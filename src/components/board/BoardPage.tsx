"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { LuArrowLeft } from "react-icons/lu";
import CardDialog from "@/components/board/CardDialog";
import BoardStatusBar from "@/components/board/BoardStatus";
import CollageStudio from "@/components/board/CollageStudio";
import FlipCard from "@/components/board/FlipCard";
import ViewSwitcher from "@/components/board/ViewSwitcher";
import { BoardHero, BoardSkeleton, DraftNotice, EmptyBoard, SourceNotice } from "@/components/board/BoardParts";
import CardEditDialog from "@/components/editor/CardEditDialog";
import SiteHeader from "@/components/SiteHeader";
import { useBoard } from "@/context/BoardProvider";
import { useStored } from "@/hooks/usePersistentState";
import { parseDraft } from "@/lib/drafts";
import type { ViewMode } from "@/lib/types";
import { clearPendingView, peekPendingView } from "@/lib/view-nav";

/** A year's board. Without `year` it's the current one, as on the home page. */
export default function BoardPage({ year }: { year?: number }) {
  const { boards, current, source, loading, statusOf, toggleCheck, draftKeyFor } = useBoard();
  const shown = year === undefined ? current : (boards.find((b) => b.year === year) ?? null);
  const isCurrent = shown !== null && shown.year === current.year;
  const status = shown && source === "saved" ? statusOf(shown.year) : "open";
  const draft = parseDraft(useStored(draftKeyFor(shown?.year ?? 0)));
  const hasDraft = draft !== null && source !== "sample" && status === "open";
  const router = useRouter();
  // Open on Cards, unless the Journal page just sent us to Collage. That hint only
  // exists during client navigation, so a full load always renders Cards (no flip).
  const [view, setView] = useState<Exclude<ViewMode, "journal">>(() =>
    peekPendingView() === "collage" ? "collage" : "cards",
  );
  useEffect(() => clearPendingView(), []);
  const changeView = (v: ViewMode) => (v === "journal" ? router.push("/journal") : setView(v));
  const [flipped, setFlipped] = useState<ReadonlySet<number>>(new Set());
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [editIndex, setEditIndex] = useState<number | null>(null);

  const board = shown?.board ?? null;
  useEffect(() => {
    if (!board) return;
    document.title = board.title ? `${board.title} · enVision` : "enVision";
  }, [board]);

  if (!board || !shown) {
    return (
      <>
        <SiteHeader />
        <main className="mx-auto max-w-7xl px-4 pb-24 sm:px-6 lg:px-8">
          {loading ? (
            <BoardSkeleton />
          ) : (
            <div className="mx-auto max-w-md py-24 text-center">
              <h1 className="font-display text-4xl">No {year} board</h1>
              <p className="mt-2 text-muted">You haven&apos;t saved a board for that year.</p>
              <Link href="/history" className="btn-primary mt-6">
                See your boards
              </Link>
            </div>
          )}
        </main>
      </>
    );
  }

  const toggle =
    status === "frozen" ? undefined : (card: number, item: number) => toggleCheck(shown.year, card, item);
  // Examples aren't saved anywhere, so there's no single card to change yet.
  const canEditCards = source === "saved" && status === "open";
  const count = board.data.length;
  const allFlipped = count > 0 && flipped.size === count;
  const flipAll = () => setFlipped(allFlipped ? new Set() : new Set(board.data.map((_, i) => i)));
  const flipOne = (i: number) =>
    setFlipped((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });

  return (
    <>
      <SiteHeader>
        <ViewSwitcher
          value={view}
          onChange={changeView}
          flip={count > 0 ? { allFlipped, onToggle: flipAll } : undefined}
        />
      </SiteHeader>

      <main className="mx-auto max-w-7xl px-4 pb-24 sm:px-6 lg:px-8">
        {loading ? (
          <BoardSkeleton />
        ) : (
          <>
            {!isCurrent && (
              <Link href="/history" className="btn-ghost mt-4 -ml-3 text-muted">
                <LuArrowLeft size={15} /> All boards
              </Link>
            )}
            {/* In collage view the image itself carries the title. */}
            {view === "cards" || count === 0 ? <BoardHero board={board} year={source === "saved" ? shown.year : undefined} /> : <div className="h-8" />}
            {source === "saved" && <BoardStatusBar shown={shown} isCurrent={isCurrent} />}
            {hasDraft ? (
              <DraftNotice href={isCurrent ? "/edit" : `/edit/${shown.year}`} />
            ) : (
              <SourceNotice source={source} />
            )}
            {count === 0 ? (
              <EmptyBoard canEdit={status === "open"} />
            ) : view === "collage" ? (
              <CollageStudio board={board} year={shown.year} onOpenCard={setOpenIndex} />
            ) : (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {board.data.map((card, i) => (
                  <FlipCard
                    key={i}
                    card={card}
                    index={i}
                    flipped={flipped.has(i)}
                    onFlip={() => flipOne(i)}
                    onToggle={toggle}
                    onEdit={canEditCards ? () => setEditIndex(i) : undefined}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </main>

      <CardDialog
        card={openIndex !== null ? (board.data[openIndex] ?? null) : null}
        index={openIndex ?? 0}
        onClose={() => setOpenIndex(null)}
        onToggle={toggle}
        onEdit={
          canEditCards
            ? () => {
                setEditIndex(openIndex);
                setOpenIndex(null);
              }
            : undefined
        }
      />
      {canEditCards && editIndex !== null && board.data[editIndex] && (
        <CardEditDialog
          key={`${shown.year}:${editIndex}`}
          year={shown.year}
          index={editIndex}
          card={board.data[editIndex]}
          onClose={() => setEditIndex(null)}
        />
      )}
    </>
  );
}
