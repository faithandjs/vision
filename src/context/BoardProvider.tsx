"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { saveBoard, saveLockDate, subscribeToBoards, timelinePath, type SavedBoards } from "@/firebase/board";
import { deleteLogEntry, saveLogEntry } from "@/firebase/logs";
import { useToday } from "@/hooks/useToday";
import { todayIso, toggleChecklistItem } from "@/lib/board";
import { draftKey } from "@/lib/drafts";
import { sampleBoard } from "@/lib/sample-board";
import type { Board, LogEntry, YearBoard } from "@/lib/types";
import { boardStatus, planningYear, type BoardStatus } from "@/lib/years";
import { useAuth } from "./AuthProvider";
import { useToast } from "./ToastProvider";

/**
 * - `sample`:  signed out; showing the example board (changes stay local)
 * - `starter`: signed in, but nothing saved yet; showing the example board
 * - `saved`:   the user's own boards, synced live from the database
 */
export type BoardSource = "sample" | "starter" | "saved";

interface BoardContextValue {
  /** Saved boards, newest year first. Empty unless `source` is "saved". */
  boards: YearBoard[];
  /** The board on the home page: the newest saved one, or the example. */
  current: YearBoard;
  source: BoardSource;
  loading: boolean;
  today: string;
  /** The year a new board would be for. */
  planning: number;
  statusOf: (year: number) => BoardStatus;
  toggleCheck: (year: number, cardIndex: number, itemIndex: number) => void;
  save: (year: number, board: Board) => Promise<void>;
  setLockDate: (year: number, date: string) => Promise<void>;
  saveMoment: (year: number, entry: LogEntry) => Promise<void>;
  deleteMoment: (year: number, id: string) => Promise<void>;
  /** localStorage key for a year's unsaved editor draft. */
  draftKeyFor: (year: number) => string;
}

const BoardContext = createContext<BoardContextValue | null>(null);

export function BoardProvider({ children }: { children: React.ReactNode }) {
  const { user, loading: authLoading } = useAuth();
  const toast = useToast();
  const today = useToday();
  const uid = user?.uid ?? null;

  // Latest snapshot from the database, tagged with whose it is so a stale
  // value is never shown after switching accounts.
  const [remote, setRemote] = useState<({ uid: string } & SavedBoards) | null>(null);
  // Unsaved, local-only board (sample/starter) — also tagged by owner.
  const [local, setLocal] = useState<{ uid: string | null; board: Board } | null>(null);

  useEffect(() => {
    if (!uid) return;
    return subscribeToBoards(
      uid,
      todayIso,
      (saved) => setRemote({ uid, ...saved }),
      (err) => {
        console.error(err);
        toast("Couldn't load your board. Check your database rules.", "error");
        setRemote({ uid, boards: [], rootYear: null });
      },
    );
  }, [uid, toast]);

  const mine = remote && remote.uid === uid ? remote : null;
  const loading = authLoading || (uid !== null && mine === null);
  const boards = useMemo(() => mine?.boards ?? [], [mine]);
  const rootYear = mine?.rootYear ?? null;
  const source: BoardSource = !uid ? "sample" : boards.length ? "saved" : "starter";
  const planning = planningYear(today);
  const example = local && local.uid === uid ? local.board : sampleBoard;
  const current = useMemo(
    () => boards[0] ?? { year: planning, board: example, timeline: [] },
    [boards, planning, example],
  );

  const statusOn = useCallback(
    (year: number, day: string) => boardStatus(year, (y) => boards.find((b) => b.year === y)?.board.lockDate, day),
    [boards],
  );
  const statusOf = useCallback((year: number) => statusOn(year, today), [statusOn, today]);

  const toggleCheck = useCallback(
    (year: number, cardIndex: number, itemIndex: number) => {
      if (source !== "saved" || !uid) {
        setLocal({ uid, board: toggleChecklistItem(example, cardIndex, itemIndex) });
        return;
      }
      const target = boards.find((b) => b.year === year);
      if (!target || statusOn(year, todayIso()) === "frozen") return;
      // The database fires a local event immediately, and rolls back if the
      // write is rejected, so no separate optimistic state is needed.
      saveBoard(uid, year, rootYear, toggleChecklistItem(target.board, cardIndex, itemIndex)).catch(() =>
        toast("Couldn't save that change.", "error"),
      );
    },
    [source, uid, example, boards, rootYear, statusOn, toast],
  );

  const save = useCallback(
    async (year: number, board: Board) => {
      if (!uid) throw new Error("Sign in to save your board.");
      // A past year can be added once, but not changed afterwards.
      const exists = boards.some((b) => b.year === year);
      if (exists && statusOn(year, todayIso()) !== "open") throw new Error(`The ${year} board is locked.`);
      await saveBoard(uid, year, rootYear, board);
    },
    [uid, boards, rootYear, statusOn],
  );

  const setLockDate = useCallback(
    async (year: number, date: string) => {
      if (!uid) throw new Error("Sign in to change your board.");
      await saveLockDate(uid, year, rootYear, date);
    },
    [uid, rootYear],
  );

  const momentPath = useCallback(
    (year: number) => {
      if (!uid) throw new Error("Sign in to use your timeline.");
      if (statusOn(year, todayIso()) === "frozen") throw new Error(`The ${year} board is view only.`);
      return timelinePath(uid, year, rootYear);
    },
    [uid, rootYear, statusOn],
  );
  const saveMoment = useCallback(
    async (year: number, entry: LogEntry) => saveLogEntry(momentPath(year), entry),
    [momentPath],
  );
  const deleteMoment = useCallback(
    async (year: number, id: string) => deleteLogEntry(momentPath(year), id),
    [momentPath],
  );

  const draftKeyFor = useCallback(
    (year: number) => draftKey(uid ?? "none", year === (boards.length ? rootYear : planning) ? undefined : year),
    [uid, boards, rootYear, planning],
  );

  return (
    <BoardContext.Provider
      value={{
        boards,
        current,
        source,
        loading,
        today,
        planning,
        statusOf,
        toggleCheck,
        save,
        setLockDate,
        saveMoment,
        deleteMoment,
        draftKeyFor,
      }}
    >
      {children}
    </BoardContext.Provider>
  );
}

export function useBoard() {
  const ctx = useContext(BoardContext);
  if (!ctx) throw new Error("useBoard must be used inside BoardProvider");
  return ctx;
}
