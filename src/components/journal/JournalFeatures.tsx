"use client";
import Link from "next/link";
import { useRef } from "react";
import { LuArrowRight, LuBlocks, LuHeart, LuMilestone, LuPlus, LuX } from "react-icons/lu";
import { SceneSticker } from "@/components/scenes/Stickers";
import { useBoard } from "@/context/BoardProvider";
import { useToast } from "@/context/ToastProvider";
import { setGratitudeAdded } from "@/firebase/logs";
import { useGratitude } from "@/hooks/useGratitude";
import { formatEntryDate } from "@/lib/board";
import type { LogEntry } from "@/lib/types";

// Extras for the journal. Each one is a card among the entries that opens its
// own page. To add another: list it here and give it a card in FeatureCards.
const FEATURES = [
  {
    id: "gratitude",
    name: "Gratitude log",
    about: "Write down what you're grateful for, with reminders if you'd like them.",
    Icon: LuHeart,
  },
] as const;

/** Opens a list of features that aren't in the journal yet. Hidden when there's nothing to add. */
export function AddFeature() {
  const { uid, gratitude } = useGratitude();
  const toast = useToast();
  const ref = useRef<HTMLDialogElement>(null);
  const available = FEATURES.filter((f) => f.id === "gratitude" && gratitude && !gratitude.added);
  if (!uid || available.length === 0) return null;

  const add = async (name: string) => {
    ref.current?.close();
    try {
      await setGratitudeAdded(uid, true);
      toast(`${name} added to your journal.`);
    } catch (err) {
      console.error(err);
      toast("Couldn't add that. Try again.", "error");
    }
  };

  return (
    <>
      <button className="btn-outline" onClick={() => ref.current?.showModal()}>
        <LuBlocks size={15} /> Add a feature
      </button>
      <dialog
        ref={ref}
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
        aria-labelledby="features-title"
        className="m-auto w-[min(28rem,calc(100%-2rem))] rounded-3xl border-0 bg-surface p-6 text-left text-ink shadow-2xl ring-1 ring-line"
      >
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 id="features-title" className="font-display text-3xl">
            Add a feature
          </h2>
          <button className="icon-btn -mr-2" onClick={() => ref.current?.close()} aria-label="Close">
            <LuX size={18} />
          </button>
        </div>
        <ul className="space-y-3">
          {available.map(({ id, name, about, Icon }) => (
            <li key={id} className="flex items-center gap-4 rounded-2xl border border-line p-4">
              <Icon size={22} className="shrink-0 text-accent-deep" />
              <div className="flex-1">
                <h3 className="font-medium">{name}</h3>
                <p className="text-sm text-muted">{about}</p>
              </div>
              <button className="btn-accent" onClick={() => add(name)}>
                <LuPlus size={15} /> Add
              </button>
            </li>
          ))}
        </ul>
      </dialog>
    </>
  );
}

/** List items for the journal grid: the features you've added, then timelines of boards still going. */
export function FeatureCards() {
  const { gratitude } = useGratitude();
  const { boards, statusOf } = useBoard();
  const timelines = boards.filter((b) => b.timeline.length > 0 && statusOf(b.year) !== "frozen");
  return (
    <>
      {gratitude?.added && (
        <FeatureCard
          href="/journal/gratitude"
          label="Gratitude log"
          title="What I'm grateful for"
          Icon={LuHeart}
          entries={gratitude.entries}
          empty="Nothing logged yet. What was good about today?"
          sticker={1}
        />
      )}
      {timelines.map((b) => (
        <FeatureCard
          key={b.year}
          href={`/journal/timeline/${b.year}`}
          label="Timeline"
          title={`${b.year} so far`}
          Icon={LuMilestone}
          entries={b.timeline}
          empty=""
          sticker={2}
        />
      ))}
    </>
  );
}

/** Looks like a paper-note entry, but opens a page rather than a note. */
function FeatureCard({
  href,
  label,
  title,
  Icon,
  entries,
  empty,
  sticker,
}: {
  href: string;
  label: string;
  title: string;
  Icon: typeof LuHeart;
  entries: LogEntry[];
  empty: string;
  sticker: number;
}) {
  const latest = entries[0];
  return (
    <li className="relative">
      <Link
        href={href}
        className="group animate-rise relative flex h-full w-full flex-col overflow-hidden rounded-3xl border border-line bg-[color-mix(in_oklab,var(--accent)_12%,var(--bg))] p-6 pt-10 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-black/10"
      >
        <span aria-hidden className="absolute top-0 left-1/2 h-5 w-20 -translate-x-1/2 -rotate-3 bg-accent/45" />
        <p className="eyebrow flex items-center gap-1.5">
          <Icon size={12} /> {label}
        </p>
        <h3 className="mt-2 font-display text-3xl leading-tight text-balance">{title}</h3>
        <p className="mt-3 line-clamp-5 font-display text-xl text-muted italic">{latest?.text ?? empty}</p>
        <div className="mt-auto flex items-center gap-3 pt-5 text-xs text-muted">
          {latest && (
            <span className="tabular-nums">
              {entries.length} {entries.length === 1 ? "note" : "notes"} · last {formatEntryDate(latest.date)}
            </span>
          )}
          <span className="ml-auto flex items-center gap-1 font-medium text-accent-deep opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100">
            Open <LuArrowRight size={13} />
          </span>
        </div>
      </Link>
      <SceneSticker index={sticker} className="note-sticker" />
    </li>
  );
}
