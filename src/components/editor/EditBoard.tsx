"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { LuArrowLeft, LuLock, LuPlus } from "react-icons/lu";
import SiteHeader from "@/components/SiteHeader";
import { useAuth } from "@/context/AuthProvider";
import { useBoard } from "@/context/BoardProvider";
import { useToast } from "@/context/ToastProvider";
import { formatEntryDate } from "@/lib/board";
import type { Board, YearBoard } from "@/lib/types";
import { firstLockDay, isLockDay, lastLockDay, lockDay, OLDEST_YEAR } from "@/lib/years";
import BoardEditor from "./BoardEditor";
import LockDateInput from "./LockDateInput";

const BLANK: Board = { title: "", theme: "", data: [] };

/** Auth guard, loading and lock check around the editor. Without `year` it edits the current board. */
export default function EditBoard({ year: asked }: { year?: number }) {
  const { user, loading: authLoading } = useAuth();
  const { boards, current, source, loading, today, planning, statusOf, save, draftKeyFor } = useBoard();
  const router = useRouter();
  const here = asked === undefined ? "/edit" : `/edit/${asked}`;

  useEffect(() => {
    if (!authLoading && !user) router.replace(`/signin?next=${here}`);
  }, [authLoading, user, router, here]);

  if (loading || !user) {
    return (
      <>
        <SiteHeader />
        <main aria-busy="true" className="mx-auto max-w-3xl animate-pulse px-4 py-14 sm:px-6">
          <div className="h-12 w-2/3 rounded-2xl bg-surface-muted" />
          <div className="mt-10 h-48 rounded-3xl bg-surface-muted" />
          <div className="mt-6 h-96 rounded-3xl bg-surface-muted" />
        </main>
      </>
    );
  }

  const year = asked ?? current.year;
  const saved = boards.find((b) => b.year === year);
  if (!saved && (year > planning || year < OLDEST_YEAR)) {
    return (
      <Message title={`No ${year} board yet`}>
        <p className="mt-2 text-muted">
          {year > planning ? `You can start it on ${formatEntryDate(`${year - 1}-04-01`)}.` : "That's a little too far back."}
        </p>
      </Message>
    );
  }
  if (saved && statusOf(year) !== "open") return <Locked saved={saved} />;

  // Only someone's very first board starts from the example.
  const isStarter = source === "starter" && year === planning;
  return (
    <BoardEditor
      key={`${user.uid}:${year}`}
      year={year}
      today={today}
      isPast={year < planning}
      initial={saved?.board ?? (isStarter ? current.board : BLANK)}
      isStarter={isStarter}
      storageKey={draftKeyFor(year)}
      home={saved ? (year === current.year ? "/" : `/history/${year}`) : "/history"}
      savedHome={year >= current.year || !boards.length ? "/" : `/history/${year}`}
      onSave={(board) => save(year, board)}
    />
  );
}

function Message({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main className="animate-rise mx-auto max-w-md px-4 py-24 text-center">
        <h1 className="font-display text-4xl text-balance">{title}</h1>
        {children}
        <Link href="/history" className="btn-ghost mt-6 text-muted">
          <LuArrowLeft size={15} /> All boards
        </Link>
      </main>
    </>
  );
}

function Locked({ saved: { year, board } }: { saved: YearBoard }) {
  const { today, planning, boards, statusOf, setLockDate } = useBoard();
  const toast = useToast();
  const [date, setDate] = useState(lastLockDay(year));
  const [busy, setBusy] = useState(false);
  const frozen = statusOf(year) === "frozen";
  // The last day can move, but never out of the first quarter.
  const canMove = today >= firstLockDay(year) && today <= lastLockDay(year);
  const valid = isLockDay(year, date) && date >= today;

  const move = async () => {
    setBusy(true);
    try {
      await setLockDate(year, date);
      toast(`You can edit until ${formatEntryDate(date)}.`);
    } catch (err) {
      console.error(err);
      toast("Couldn't change the date. Try again.", "error");
      setBusy(false);
    }
  };

  return (
    <Message title={`Your ${year} board is locked`}>
      <LuLock size={22} className="mx-auto mt-5 text-accent-deep" />
      <p className="mt-4 text-muted">
        {frozen
          ? "It's a finished year now, so it's here to look back on."
          : `The last day to edit was ${formatEntryDate(lockDay(year, board.lockDate))}. You can still tick off your lists and add to your timeline.`}
      </p>
      {canMove && (
        <div className="mt-8 rounded-3xl border border-line bg-surface p-5">
          <label htmlFor="lock-date" className="label">
            Need more time?
          </label>
          <div className="flex justify-center gap-2">
            <LockDateInput id="lock-date" year={year} today={today} value={date} invalid={!valid} onChange={setDate} />
            <button onClick={move} disabled={!valid || busy} className="btn-accent">
              Unlock until then
            </button>
          </div>
          <p className="mt-2 text-xs text-muted">Up to {formatEntryDate(lastLockDay(year))}. After that it stays locked.</p>
        </div>
      )}
      {planning > year && !boards.some((b) => b.year === planning) && (
        <div className="mt-8">
          <Link href={`/edit/${planning}`} className="btn-accent">
            <LuPlus size={15} /> Start your {planning} board
          </Link>
        </div>
      )}
    </Message>
  );
}
