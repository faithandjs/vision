"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { LuLayoutGrid } from "react-icons/lu";
import { useAuth } from "@/context/AuthProvider";
import { useBoard } from "@/context/BoardProvider";
import { useLogEditing } from "@/hooks/useLogEditing";
import type { LogEntry } from "@/lib/types";
import LogComposer from "./LogComposer";
import LogMonths from "./LogMonths";
import LogPage from "./LogPage";

/** A board's whole timeline, opened from the journal or from the board. */
export default function TimelinePage({ year }: { year: number }) {
  const { user, loading: authLoading } = useAuth();
  const { boards, current, loading, statusOf, saveMoment, deleteMoment } = useBoard();
  const router = useRouter();
  const shown = boards.find((b) => b.year === year);
  const { editing, edit, stop } = useLogEditing(shown?.timeline ?? []);

  useEffect(() => {
    if (!authLoading && !user) router.replace(`/signin?next=/journal/timeline/${year}`);
  }, [authLoading, user, router, year]);

  const canEdit = shown !== undefined && statusOf(year) !== "frozen";
  const onSave = canEdit ? (entry: LogEntry) => saveMoment(year, entry) : undefined;

  return (
    <LogPage
      eyebrow="Timeline"
      title={`${year} so far`}
      intro="What you did about your board, day by day."
      loading={loading || !user}
      actions={
        shown && (
          <Link href={year === current.year ? "/" : `/history/${year}`} className="btn-outline">
            <LuLayoutGrid size={14} /> See the {year} board
          </Link>
        )
      }
      composer={onSave && <LogComposer editing={editing} onDone={stop} placeholder="Today I…" onSave={onSave} />}
    >
      {shown ? (
        <LogMonths
          entries={shown.timeline}
          empty="Nothing here yet."
          editing={editing}
          onEdit={canEdit ? edit : undefined}
          onDelete={canEdit ? (id) => deleteMoment(year, id) : undefined}
        />
      ) : (
        <p className="text-center text-muted">You haven&apos;t saved a board for {year}.</p>
      )}
    </LogPage>
  );
}
