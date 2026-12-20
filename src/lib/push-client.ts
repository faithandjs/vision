import type { User } from "firebase/auth";
import { deviceId, type ReminderSchedule, type ReminderStatus } from "./reminders";

/** Whether this browser can get notifications. iPhones and iPads only can once the app is installed. */
export function pushSupport(): "yes" | "install" | "no" {
  if ("serviceWorker" in navigator && "PushManager" in window && "Notification" in window) return "yes";
  const apple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  const installed = window.matchMedia("(display-mode: standalone)").matches;
  return apple && !installed ? "install" : "no";
}

export class ReminderError extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
  }
}

async function api(user: User, method: string, body?: unknown): Promise<ReminderStatus> {
  const res = await fetch("/api/reminders", {
    method,
    headers: { Authorization: `Bearer ${await user.getIdToken()}`, "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new ReminderError(data?.error ?? "Couldn't reach the server", res.status);
  return data;
}

export const loadReminder = (user: User) => api(user, "GET");
export const updateReminder = (user: User, schedule: ReminderSchedule) => api(user, "PUT", { schedule });

/** This device's id, if it's set up for notifications. Matches against ReminderStatus.devices. */
export async function thisDevice() {
  const registration = await navigator.serviceWorker?.getRegistration("/");
  const subscription = await registration?.pushManager?.getSubscription();
  return subscription ? deviceId(subscription.endpoint) : null;
}

/** Asks for permission and signs this device up. Call it from a click, or browsers won't ask. */
export async function remindHere(user: User, schedule: ReminderSchedule, publicKey: string) {
  if ((await Notification.requestPermission()) !== "granted") {
    throw new ReminderError("Notifications are blocked. Allow them for this site in your browser's settings.");
  }
  await navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" });
  const { pushManager } = await navigator.serviceWorker.ready;
  // Start clean, in case an old sign-up used a different key.
  await (await pushManager.getSubscription())?.unsubscribe();
  const subscription = await pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: publicKey });
  return api(user, "PUT", { schedule, subscription: subscription.toJSON() });
}

export async function stopReminders(user: User) {
  const status = await api(user, "DELETE");
  const registration = await navigator.serviceWorker?.getRegistration("/");
  await (await registration?.pushManager?.getSubscription())?.unsubscribe();
  return status;
}
