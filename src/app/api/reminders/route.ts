import { deviceId, nextReminder, parseSchedule, type ReminderStatus } from "@/lib/reminders";
import { adminDb, requestUid } from "@/lib/server/firebase-admin";
import { parseSubscription, remindersConfigured, sendPush } from "@/lib/server/push";
import { REMINDERS_PATH, type StoredReminder } from "@/lib/server/reminder-store";

// The signed-in user's gratitude reminder: read it, set it, or turn it off.

const MAX_DEVICES = 10;
const fail = (status: number, error: string) => Response.json({ error }, { status });

async function open(req: Request) {
  if (!remindersConfigured()) return fail(503, "Reminders aren't set up on this server");
  const uid = await requestUid(req);
  if (!uid) return fail(401, "Sign in first");
  return adminDb().ref(`${REMINDERS_PATH}/${uid}`);
}

const status = (stored: StoredReminder | null): ReminderStatus => ({
  schedule: stored && { days: stored.days, time: stored.time, tz: stored.tz },
  devices: Object.keys(stored?.devices ?? {}),
  publicKey: process.env.VAPID_PUBLIC_KEY!,
});

export async function GET(req: Request) {
  const ref = await open(req);
  if (ref instanceof Response) return ref;
  return Response.json(status((await ref.get()).val()));
}

/** Body: { schedule, subscription? }. A device that's new gets a notification straight away, to show it works. */
export async function PUT(req: Request) {
  const ref = await open(req);
  if (ref instanceof Response) return ref;
  const body = await req.json().catch(() => null);
  const schedule = parseSchedule(body?.schedule);
  if (!schedule) return fail(400, "Invalid schedule");

  const stored: StoredReminder | null = (await ref.get()).val();
  const devices = { ...stored?.devices };
  if (body.subscription) {
    const subscription = parseSubscription(body.subscription);
    if (!subscription) return fail(400, "Invalid subscription");
    const id = await deviceId(subscription.endpoint);
    if (!devices[id]) {
      if (Object.keys(devices).length >= MAX_DEVICES) return fail(409, "Too many devices");
      const sent = await sendPush(subscription, {
        title: "Reminders are on",
        body: "This is how we'll remind you to log what you're grateful for.",
        url: "/journal/gratitude",
      });
      if (sent !== "sent") return fail(502, "Couldn't reach this device");
    }
    devices[id] = subscription;
  }
  if (!Object.keys(devices).length) return fail(400, "No device to remind");

  const next: StoredReminder = { ...schedule, nextAt: nextReminder(schedule, Date.now()), devices };
  await ref.set(next);
  return Response.json(status(next));
}

/** Turns the reminder off on every device. */
export async function DELETE(req: Request) {
  const ref = await open(req);
  if (ref instanceof Response) return ref;
  await ref.remove();
  return Response.json(status(null));
}
