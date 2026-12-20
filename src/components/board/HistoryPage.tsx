"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { LuArrowRight, LuPlus } from "react-icons/lu";
import CoverImage from "@/components/CoverImage";
import SiteHeader from "@/components/SiteHeader";
import { useAuth } from "@/context/AuthProvider";
import { useBoard } from "@/context/BoardProvider";
import { boardProgress } from "@/lib/board";
import type { YearBoard } from "@/lib/types";
import { BoardSkeleton } from "./BoardParts";
import { StatusChip } from "./BoardStatus";

/** Every year's board, newest first. */
export default function HistoryPage() {
  const { user, loading: authLoading } = useAuth();
  const { boards, loading, planning } = useBoard();
  const router = useRouter();

  useEffect(() => {
    if (!authLoading && !user) router.replace("/signin?next=/history");
  }, [authLoading, user, router]);

  const years = new Set(boards.map((b) => b.year));
  // Offer the ten years before the one being planned.
  const missing = Array.from({ length: 10 }, (_, i) => planning - 1 - i).filter((y) => !years.has(y));

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 pb-24 sm:px-6 lg:px-8">
        {loading || !user ? (
          <BoardSkeleton />
        ) : (
          <>
            <section className="animate-rise py-12 text-center sm:py-16">
              <p className="eyebrow">History</p>
              <h1 className="mt-4 font-display text-5xl leading-[1.05] tracking-tight sm:text-7xl">Your boards</h1>
            </section>
            <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {!years.has(planning) && (
                <li className="grid place-items-center rounded-3xl border-2 border-dashed border-line p-6 text-center">
                  <div>
                    <h2 className="font-display text-4xl">{planning}</h2>
                    <p className="mt-1 text-sm text-muted">Not started yet.</p>
                    <Link href={`/edit/${planning}`} className="btn-accent mt-5">
                      <LuPlus size={15} /> Start your {planning} board
                    </Link>
                  </div>
                </li>
              )}
              {boards.map((b, i) => (
                <li key={b.year}>
                  <YearCard board={b} href={i === 0 ? "/" : `/history/${b.year}`} />
                </li>
              ))}
              {missing.length > 0 && (
                <li className="grid place-items-center rounded-3xl border-2 border-dashed border-line p-6 text-center">
                  <AddPast years={missing} />
                </li>
              )}
            </ol>
          </>
        )}
      </main>
    </>
  );
}

function YearCard({ board, href }: { board: YearBoard; href: string }) {
  const { done, total } = boardProgress(board.board);
  const covers = board.board.data.slice(0, 4);
  return (
    <Link
      href={href}
      className="group animate-rise flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-surface shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-black/10"
    >
      <div className={"grid aspect-[16/10] gap-0.5 overflow-hidden " + (covers.length > 1 ? "grid-cols-2" : "")}>
        {covers.length ? (
          covers.map((c, i) => (
            <CoverImage
              key={i}
              src={c.image.src}
              alt=""
              className={"size-full min-h-0 " + (covers.length === 3 && i === 0 ? "row-span-2" : "")}
            />
          ))
        ) : (
          <div className="bg-surface-muted" />
        )}
      </div>
      <div className="flex flex-1 flex-col p-6">
        <h2 className="font-display text-4xl leading-tight">{board.year}</h2>
        {board.board.title && board.board.title !== String(board.year) && (
          <p className="mt-1 truncate text-muted">{board.board.title}</p>
        )}
        {total > 0 && (
          <p className="mt-1 text-sm text-muted tabular-nums">
            {done} of {total} intentions complete
          </p>
        )}
        <div className="mt-auto flex items-end justify-between gap-3 pt-5">
          <StatusChip board={board} />
          <LuArrowRight size={16} className="shrink-0 text-accent-deep transition group-hover:translate-x-1" />
        </div>
      </div>
    </Link>
  );
}

function AddPast({ years }: { years: number[] }) {
  const router = useRouter();
  const [year, setYear] = useState(years[0]);
  const value = years.includes(year) ? year : years[0];
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        router.push(`/edit/${value}`);
      }}
    >
      <h2 className="font-display text-2xl">Had a board before?</h2>
      <p className="mt-1 text-sm text-muted">Add a past year. It locks once you save it.</p>
      <div className="mt-5 flex justify-center gap-2">
        <label htmlFor="past-year" className="sr-only">
          Year
        </label>
        <select
          id="past-year"
          value={value}
          onChange={(e) => setYear(Number(e.target.value))}
          className="input w-auto py-2"
        >
          {years.map((y) => (
            <option key={y}>{y}</option>
          ))}
        </select>
        <button className="btn-outline">
          <LuPlus size={15} /> Add
        </button>
      </div>
    </form>
  );
}
