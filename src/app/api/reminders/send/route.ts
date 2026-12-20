import { createHash, timingSafeEqual } from "node:crypto";
import { nextReminder, parseSchedule } from "@/lib/reminders";
import { adminDb } from "@/lib/server/firebase-admin";
import { remindersConfigured, sendPush } from "@/lib/server/push";
import { GRATITUDE_MESSAGE, REMINDERS_PATH, type StoredReminder } from "@/lib/server/reminder-store";

// Sends every reminder that's due. Something has to call this every few minutes
// with `Authorization: Bearer $CRON_SECRET`; see .github/workflows/reminders.yml.

export const dynamic = "force-dynamic";

/** If the caller was down for a while, skip rather than remind at an odd hour. */
const TOO_LATE = 3 * 60 * 60 * 1000;

function authorized(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const hash = (s: string) => createHash("sha256").update(s).digest();
  return timingSafeEqual(hash(req.headers.get("authorization") ?? ""), hash(`Bearer ${secret}`));
}

export async function GET(req: Request) {
  if (!authorized(req)) return Response.json({ error: "Unauthorized" }, { status: 401 });
  if (!remindersConfigured()) return Response.json({ error: "Reminders aren't set up" }, { status: 503 });

  const now = Date.now();
  const all = adminDb().ref(REMINDERS_PATH);
  const due = (await all.orderByChild("nextAt").endAt(now).get()).val() as Record<string, StoredReminder> | null;

  let sent = 0;
  await Promise.all(
    Object.entries(due ?? {}).map(async ([uid, reminder]) => {
      const ref = all.child(uid);
      const schedule = parseSchedule(reminder);
      if (!schedule) return ref.remove();
      // Move it to its next time first. If two calls overlap, only one wins this
      // and sends. (The first run may see null, before the value has loaded.)
      const claim = await ref.child("nextAt").transaction((current: number | null) => {
        if (current === null) return current;
        return current === reminder.nextAt ? nextReminder(schedule, now) : undefined;
      });
      if (!claim.committed || claim.snapshot.val() === null || now - reminder.nextAt > TOO_LATE) return;
      await Promise.all(
        Object.entries(reminder.devices ?? {}).map(async ([id, device]) => {
          const result = await sendPush(device, GRATITUDE_MESSAGE);
          if (result === "sent") sent++;
          if (result === "gone") await ref.child(`devices/${id}`).remove();
        }),
      );
    }),
  );
  return Response.json({ due: Object.keys(due ?? {}).length, sent });
}
