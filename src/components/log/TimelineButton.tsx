"use client";
import Link from "next/link";
import { useRef } from "react";
import { LuArrowRight, LuMilestone, LuX } from "react-icons/lu";
import { useBoard } from "@/context/BoardProvider";
import { useLogEditing } from "@/hooks/useLogEditing";
import type { YearBoard } from "@/lib/types";
import LogComposer from "./LogComposer";
import LogDays from "./LogDays";

const RECENT = 5;

/** Opens a board's timeline over the board: add a line, see the latest few, or go to the whole thing. */
export default function TimelineButton({ shown: { year, timeline } }: { shown: YearBoard }) {
  const { statusOf, saveMoment, deleteMoment } = useBoard();
  const { editing, edit, stop } = useLogEditing(timeline);
  const ref = useRef<HTMLDialogElement>(null);
  const canAdd = statusOf(year) !== "frozen";
  if (!canAdd && timeline.length === 0) return null;

  const open = () => {
    ref.current?.showModal();
    // Ready to type, except where that would bring up an on-screen keyboard.
    if (window.matchMedia("(pointer: fine)").matches) {
      ref.current?.querySelector<HTMLElement>(editing ? "[data-editing] textarea" : "textarea")?.focus();
    }
  };

  return (
    <>
      <button className="btn-accent py-1.5" onClick={open}>
        <LuMilestone size={14} /> {canAdd ? "Add to timeline" : "Timeline"}
      </button>
      <dialog
        ref={ref}
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
        aria-labelledby="timeline-title"
        className="no-scrollbar m-auto max-h-[calc(100dvh-2rem)] w-[min(34rem,calc(100%-2rem))] overflow-y-auto rounded-3xl border-0 bg-surface p-0 text-left text-ink shadow-2xl ring-1 ring-line"
      >
        <div className="p-6 sm:p-8">
          <div className="mb-5 flex items-center justify-between gap-3">
            <h2 id="timeline-title" className="font-display text-4xl leading-tight">
              {year} so far
            </h2>
            <button className="icon-btn -mr-2" onClick={() => ref.current?.close()} aria-label="Close">
              <LuX size={18} />
            </button>
          </div>
          {canAdd && (
            <LogComposer
              editing={editing}
              onDone={stop}
              placeholder="Today I…"
              onSave={(entry) => saveMoment(year, entry)}
            />
          )}
          {timeline.length === 0 ? (
            <p className="mt-6 text-center text-muted">Did something towards your board today? Write it down.</p>
          ) : (
            <>
              <LogDays
                entries={timeline}
                limit={RECENT}
                caption="month"
                className={canAdd ? "mt-7" : ""}
                editing={editing}
                onEdit={canAdd ? edit : undefined}
                onDelete={canAdd ? (id) => deleteMoment(year, id) : undefined}
              />
              <Link href={`/journal/timeline/${year}`} className="btn-outline w-full">
                View more <LuArrowRight size={14} />
              </Link>
            </>
          )}
        </div>
      </dialog>
    </>
  );
}
