import type { PushSubscription } from "web-push";
import type { ReminderSchedule } from "@/lib/reminders";
import type { PushMessage } from "./push";

// Reminders live outside users/{uid}, at reminders/gratitude/{uid}, so the sender
// can find the ones that are due without reading everyone's boards. Only the
// server reads or writes them; the database rules give browsers no access.

export const REMINDERS_PATH = "reminders/gratitude";

export interface StoredReminder extends ReminderSchedule {
  /** When it next goes off (timestamp). */
  nextAt: number;
  devices?: Record<string, PushSubscription>;
}

export const GRATITUDE_MESSAGE: PushMessage = {
  title: "Gratitude log",
  body: "Don't forget to log what you're grateful for.",
  url: "/journal/gratitude",
};
