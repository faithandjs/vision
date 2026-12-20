import { isIsoDate } from "./board";
import type { Board } from "./types";

// Each year has one board. You can edit it up to a last day you choose in that
// year's first quarter; after that it locks. Dates are local yyyy-mm-dd strings,
// which compare correctly as text.

/**
 * - `open`:   everything can be edited
 * - `locked`: past its last day; only checklists and the timeline change
 * - `frozen`: the following year's board has locked too; view only
 */
export type BoardStatus = "open" | "locked" | "frozen";

export const firstLockDay = (year: number) => `${year}-01-01`;
export const lastLockDay = (year: number) => `${year}-03-31`;

export const isLockDay = (year: number, date: unknown): date is string =>
  isIsoDate(date) && date >= firstLockDay(year) && date <= lastLockDay(year);

/** The last day a year's board can be edited: the chosen day, or the end of March. */
export const lockDay = (year: number, chosen?: string) => (isLockDay(year, chosen) ? chosen : lastLockDay(year));

/** `chosenFor` gives the day picked for a year's board, if it has one. */
export function boardStatus(year: number, chosenFor: (year: number) => string | undefined, today: string): BoardStatus {
  if (today <= lockDay(year, chosenFor(year))) return "open";
  return today <= lockDay(year + 1, chosenFor(year + 1)) ? "locked" : "frozen";
}

/** The year you'd be making a board for today: this one through March, then the next. */
export function planningYear(today: string) {
  const year = Number(today.slice(0, 4));
  return today <= lastLockDay(year) ? year : year + 1;
}

/** Boards saved before years existed: use the year in the title, else the one being planned. */
export function inferYear(board: Board, today: string) {
  const planning = planningYear(today);
  for (const text of [board.title, board.theme]) {
    const year = Number(text.match(/\b20\d\d\b/)?.[0]);
    if (year && year <= planning) return year;
  }
  return planning;
}

export const OLDEST_YEAR = 2000;
