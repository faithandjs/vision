import { onValue, ref, update } from "firebase/database";
import { normalizeBoard, normalizeLog } from "@/lib/board";
import type { Board, YearBoard } from "@/lib/types";
import { inferYear } from "@/lib/years";
import { firebaseDb } from "./config";

// An account's first board sits directly on users/{uid}, from before boards had
// years, with `year` saying which one it is. It stays there so nothing has to be
// moved. Every other year is at users/{uid}/boards/{year}, in the same shape.

export interface SavedBoards {
  /** Newest year first. */
  boards: YearBoard[];
  /** The year of the board stored directly on the user, if there is one. */
  rootYear: number | null;
}

const boardPath = (uid: string, year: number, rootYear: number | null) =>
  year === rootYear ? `users/${uid}` : `users/${uid}/boards/${year}`;

export const timelinePath = (uid: string, year: number, rootYear: number | null) =>
  `${boardPath(uid, year, rootYear)}/timeline`;

function readBoard(v: unknown, year: number): YearBoard | null {
  // The user node also holds the journal; only treat it as a saved board if board fields exist.
  if (!v || typeof v !== "object" || !("title" in v || "theme" in v || "data" in v)) return null;
  return { year, board: normalizeBoard(v)!, timeline: normalizeLog("timeline" in v ? v.timeline : null) };
}

/** Live subscription to all of a user's boards. Returns the unsubscribe function. */
export function subscribeToBoards(
  uid: string,
  today: () => string,
  onData: (saved: SavedBoards) => void,
  onError: (err: Error) => void,
) {
  const userRef = ref(firebaseDb(), `users/${uid}`);
  return onValue(
    userRef,
    (snap) => {
      const v = snap.val() ?? {};
      const byYear = new Map<number, YearBoard>();
      for (const [key, value] of Object.entries(v.boards ?? {})) {
        const saved = /^\d{4}$/.test(key) ? readBoard(value, Number(key)) : null;
        if (saved) byYear.set(saved.year, saved);
      }
      let rootYear: number | null = null;
      const root = readBoard(v, 0);
      if (root) {
        rootYear = Number.isInteger(v.year) ? (v.year as number) : inferYear(root.board, today());
        byYear.set(rootYear, { ...root, year: rootYear });
        // Pin the guess, so it can't change as time passes.
        if (v.year !== rootYear) update(userRef, { year: rootYear }).catch(console.error);
      }
      onData({ boards: [...byYear.values()].sort((a, b) => b.year - a.year), rootYear });
    },
    onError,
  );
}

/**
 * Updates only the board's own fields. `set()` would replace the whole node and
 * erase the timeline (and, for the first board, the journal) stored beside it.
 */
export function saveBoard(uid: string, year: number, rootYear: number | null, board: Board) {
  const { title, theme, data, lockDate } = normalizeBoard(board)!;
  return update(ref(firebaseDb(), boardPath(uid, year, rootYear)), { title, theme, data, lockDate: lockDate ?? null });
}

export function saveLockDate(uid: string, year: number, rootYear: number | null, lockDate: string) {
  return update(ref(firebaseDb(), boardPath(uid, year, rootYear)), { lockDate });
}
