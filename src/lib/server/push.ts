import { sendNotification, WebPushError, type PushSubscription } from "web-push";

// Set these on the server to turn reminders on; see the README.
export const remindersConfigured = () =>
  Boolean(process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY && process.env.FIREBASE_SERVICE_ACCOUNT);

export interface PushMessage {
  title: string;
  body: string;
  /** Page to open when it's tapped. */
  url: string;
}

// Browsers' own push services. Anything else isn't a real subscription, and we
// shouldn't be made to send requests to it.
const PUSH_HOSTS = [".googleapis.com", ".push.services.mozilla.com", ".push.apple.com", ".notify.windows.com"];

export function parseSubscription(raw: unknown): PushSubscription | null {
  const r = raw as PushSubscription | null;
  if (typeof r?.endpoint !== "string" || typeof r.keys?.p256dh !== "string" || typeof r.keys?.auth !== "string") return null;
  try {
    const url = new URL(r.endpoint);
    if (url.protocol !== "https:" || !PUSH_HOSTS.some((h) => url.hostname.endsWith(h))) return null;
  } catch {
    return null;
  }
  return { endpoint: r.endpoint, keys: { p256dh: r.keys.p256dh, auth: r.keys.auth } };
}

/** Sends a notification to one device. "gone" means it unsubscribed and can be forgotten. */
export async function sendPush(to: PushSubscription, message: PushMessage): Promise<"sent" | "gone" | "failed"> {
  const site = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  try {
    await sendNotification(to, JSON.stringify(message), {
      TTL: 3 * 60 * 60,
      vapidDetails: {
        // Push services want a way to reach the sender: a mailto: or https: address.
        subject: process.env.VAPID_SUBJECT || `https://${site || "example.com"}`,
        publicKey: process.env.VAPID_PUBLIC_KEY!,
        privateKey: process.env.VAPID_PRIVATE_KEY!,
      },
    });
    return "sent";
  } catch (err) {
    if (err instanceof WebPushError && (err.statusCode === 404 || err.statusCode === 410)) return "gone";
    console.error("Push failed", err instanceof WebPushError ? err.statusCode : err);
    return "failed";
  }
}
