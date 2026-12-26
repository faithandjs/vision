"use client";
import Link from "next/link";
import { LuEye, LuHistory, LuLock, LuLockOpen, LuPlus } from "react-icons/lu";
import TimelineButton from "@/components/log/TimelineButton";
import { useBoard } from "@/context/BoardProvider";
import { formatEntryDate } from "@/lib/board";
import type { YearBoard } from "@/lib/types";
import { lockDay } from "@/lib/years";

/** One line on what you can still do with a board. */
export function StatusChip({ board: { year, board } }: { board: YearBoard }) {
  const { statusOf } = useBoard();
  const status = statusOf(year);
  const [Icon, text] = {
    open: [LuLockOpen, formatEntryDate(lockDay(year, board.lockDate))] as const,
    locked: [LuLock, "Lists and timeline only"] as const,
    frozen: [LuEye, "View only"] as const,
  }[status];
  return (
    <span className="inline-flex items-center gap-1.5 text-sm text-muted">
      <Icon size={14} className="shrink-0 text-accent-deep" />
      <span>
        {status === "open" && <span className="sr-only">Edit until </span>}
        {text}
      </span>
    </span>
  );
}

/** Status, the timeline, a way into past years and, when it's time, a nudge to start the next board. */
export default function BoardStatusBar({ shown, isCurrent }: { shown: YearBoard; isCurrent: boolean }) {
  const { planning, today } = useBoard();
  const month = Number(today.slice(5, 7));
  const timeForNext = isCurrent && shown.year < planning && (month <= 3 || month >= 10);
  return (
    <div className="animate-rise mb-10 flex flex-wrap items-center justify-center gap-x-4 gap-y-3 text-center">
      <StatusChip board={shown} />
      <div className="flex flex-wrap justify-center gap-2">
        <TimelineButton shown={shown} />
        <Link href="/history" className="btn-outline py-1.5">
          <LuHistory size={14} /> History
        </Link>
        {timeForNext && (
          <Link href={`/edit/${planning}`} className="btn-primary py-1.5">
            <LuPlus size={14} /> Start your {planning} board
          </Link>
        )}
      </div>
    </div>
  );
}
