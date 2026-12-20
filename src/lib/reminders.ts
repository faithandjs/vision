// Shared by the reminder settings (browser) and the reminder API (server).

export interface ReminderSchedule {
  /** Days of the week, 0 = Sunday. */
  days: number[];
  /** 24-hour "HH:mm" in `tz`. */
  time: string;
  /** IANA time zone, e.g. "Europe/London". */
  tz: string;
}

export interface ReminderStatus {
  schedule: ReminderSchedule | null;
  /** Ids of the devices that get the notification. See deviceId. */
  devices: string[];
  /** Public key browsers need to subscribe to notifications. */
  publicKey: string;
}

export function parseSchedule(raw: unknown): ReminderSchedule | null {
  const r = (raw ?? {}) as Record<string, unknown>;
  const list = Array.isArray(r.days) ? r.days : [];
  const days = [0, 1, 2, 3, 4, 5, 6].filter((d) => list.includes(d));
  if (!days.length || typeof r.time !== "string" || !/^([01]\d|2[0-3]):[0-5]\d$/.test(r.time)) return null;
  if (typeof r.tz !== "string") return null;
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: r.tz });
  } catch {
    return null;
  }
  return { days, time: r.time, tz: r.tz };
}

/** Short id for a device's push address, so the address itself needn't be sent back to browsers. */
export async function deviceId(endpoint: string) {
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(endpoint));
  return Array.from(new Uint8Array(hash).slice(0, 12), (b) => b.toString(16).padStart(2, "0")).join("");
}

/** Clock time in `tz` at a moment, written as if it were UTC. */
function wallClock(at: number, tz: string) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: tz,
    hourCycle: "h23",
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
    second: "numeric",
  }).formatToParts(at);
  const n = (type: string) => Number(parts.find((p) => p.type === type)!.value);
  return Date.UTC(n("year"), n("month") - 1, n("day"), n("hour"), n("minute"), n("second"));
}

/** When the reminder next goes off after `after`, as a timestamp. Follows clock changes. */
export function nextReminder({ days, time, tz }: ReminderSchedule, after: number): number {
  const [hours, minutes] = time.split(":").map(Number);
  const local = new Date(wallClock(after, tz));
  for (let i = 0; i <= 8; i++) {
    const wall = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate() + i, hours, minutes);
    if (!days.includes(new Date(wall).getUTCDay())) continue;
    // Undo the zone's offset; a second pass corrects it next to a clock change.
    let at = wall - (wallClock(wall, tz) - wall);
    at = wall - (wallClock(at, tz) - at);
    if (at > after) return at;
  }
  throw new Error("No days chosen");
}
