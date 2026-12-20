import { onValue, ref, remove, update } from "firebase/database";
import { normalizeLog } from "@/lib/board";
import type { LogEntry } from "@/lib/types";
import { firebaseDb } from "./config";

// Lists of dated lines, stored by id: board timelines and the gratitude log.

export const gratitudePath = (uid: string) => `users/${uid}/gratitude/entries`;

export const saveLogEntry = (path: string, { id, date, text }: LogEntry) =>
  update(ref(firebaseDb(), `${path}/${id}`), { date, text: text.trim() });

export const deleteLogEntry = (path: string, id: string) => remove(ref(firebaseDb(), `${path}/${id}`));

export interface Gratitude {
  /** Whether the log is on the journal page. Taking it off keeps the entries. */
  added: boolean;
  entries: LogEntry[];
}

export function subscribeToGratitude(uid: string, onData: (g: Gratitude) => void, onError: (err: Error) => void) {
  return onValue(
    ref(firebaseDb(), `users/${uid}/gratitude`),
    (snap) => {
      const v = snap.val();
      onData({ added: v?.added === true, entries: normalizeLog(v?.entries) });
    },
    onError,
  );
}

export const setGratitudeAdded = (uid: string, added: boolean) =>
  update(ref(firebaseDb(), `users/${uid}/gratitude`), { added });
