"use client";
import { LuPencil, LuTrash2 } from "react-icons/lu";
import { useToast } from "@/context/ToastProvider";
import { logEntryDomId } from "@/hooks/useLogEditing";
import { formatEntryDate, groupLog, MONTHS } from "@/lib/board";
import type { LogEntry } from "@/lib/types";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const weekday = (iso: string) => WEEKDAYS[new Date(`${iso}T12:00:00Z`).getUTCDay()];

export interface LogActions {
  /** The entry that's in the form right now. */
  editing: LogEntry | null;
  /** Both left out when the log is view only. */
  onEdit?: (entry: LogEntry) => void;
  onDelete?: (id: string) => Promise<void>;
}

/** The newest `limit` notes by day, oldest first within a day and numbered in that order. */
function toDays(entries: LogEntry[], limit: number) {
  const numbers = new Map<string, number>();
  for (const day of groupLog(entries, "day")) {
    day.entries.forEach((e, i) => numbers.set(e.id, day.entries.length - i));
  }
  return groupLog(entries.slice(0, limit), "day").map((day) =>
    day.entries.toReversed().map((entry) => ({ entry, number: numbers.get(entry.id) })),
  );
}

/**
 * Spreads days over columns as evenly as it can without splitting one up.
 * Takes the number of notes in each day; returns each note's grid row and column.
 */
function place(days: number[], columns: number) {
  const total = days.reduce((a, b) => a + b, 0);
  for (let rows = Math.max(Math.ceil(total / columns), ...days); ; rows++) {
    const spots: string[] = [];
    let column = 1;
    let row = 0;
    for (const count of days) {
      if (row + count > rows) {
        column++;
        row = 0;
      }
      for (let i = 0; i < count; i++) spots.push(`${++row} / ${column}`);
    }
    if (column <= columns) return spots;
  }
}

/**
 * Log entries, newest day first, each on a row with a tile. A day's first tile has
 * the date; the ones after it count up from 2.
 */
export default function LogDays({
  entries,
  caption,
  limit = Infinity,
  columns = false,
  className = "",
  ...actions
}: LogActions & {
  entries: LogEntry[];
  /** What goes under the day's number. */
  caption: "weekday" | "month";
  /** Show only the newest few. */
  limit?: number;
  /** Use two or three columns where there's room, with rows lined up across them. */
  columns?: boolean;
  className?: string;
}) {
  const days = toDays(entries, limit);
  const counts = days.map((notes) => notes.length);
  const two = columns ? place(counts, 2) : [];
  const three = columns ? place(counts, 3) : [];

  return (
    <ol className={`${columns ? "md:grid md:grid-cols-2 md:gap-x-8 xl:grid-cols-3" : ""} ${className}`}>
      {days
        .flatMap((notes) => notes.map(({ entry, number }, i) => ({ entry, number, first: i === 0 })))
        .map(({ entry, number, first }, i) => (
          <li
            key={entry.id}
            style={columns ? ({ "--two": two[i], "--three": three[i] } as React.CSSProperties) : undefined}
            className={`flex gap-3.5 self-start pb-5 ${columns ? "md:[grid-area:var(--two)] xl:[grid-area:var(--three)]" : ""}`}
          >
            {/* As tall as two lines of text, so short and long notes take up the same row. */}
            <time
              dateTime={entry.date}
              className="log-day grid h-13 w-11 shrink-0 content-center rounded-xl text-center leading-none"
            >
              <span className="sr-only">
                {formatEntryDate(entry.date)}
                {!first && `, note ${number}`}
              </span>
              {first ? (
                <>
                  <span aria-hidden className="text-lg leading-none font-semibold tabular-nums">
                    {Number(entry.date.slice(8))}
                  </span>
                  <span aria-hidden className="mt-1 text-[0.65rem] leading-none font-medium">
                    {caption === "weekday" ? weekday(entry.date) : MONTHS[Number(entry.date.slice(5, 7)) - 1]}
                  </span>
                </>
              ) : (
                <span aria-hidden className="text-lg leading-none font-medium text-ink/70 tabular-nums">
                  {number}
                </span>
              )}
            </time>
            <Entry entry={entry} {...actions} />
          </li>
        ))}
    </ol>
  );
}

function Entry({ entry, editing, onEdit, onDelete }: LogActions & { entry: LogEntry }) {
  const toast = useToast();

  const remove = async () => {
    if (!onDelete || !window.confirm("Delete this? It can't be undone.")) return;
    try {
      await onDelete(entry.id);
    } catch (err) {
      console.error(err);
      toast("Couldn't delete that. Try again.", "error");
    }
  };

  return (
    <div
      id={logEntryDomId(entry.id)}
      tabIndex={-1}
      className={
        "group relative -mx-2 flex min-w-0 flex-1 items-start gap-1 self-center rounded-lg px-2 outline-none " +
        (editing?.id === entry.id ? "bg-surface ring-2 ring-accent" : "")
      }
    >
      <p className="min-w-0 flex-1 leading-relaxed break-words whitespace-pre-wrap">{entry.text}</p>
      {onEdit && onDelete && (
        // With a mouse these float over the text on hover, so they don't take up its width.
        <div className="pill -my-1 flex shrink-0 transition pointer-fine:absolute pointer-fine:top-0 pointer-fine:right-0 pointer-fine:bg-surface pointer-fine:opacity-0 pointer-fine:shadow-sm pointer-fine:group-hover:opacity-100 pointer-fine:group-has-focus-visible:opacity-100">
          <button className="icon-btn size-8" onClick={() => onEdit(entry)} aria-label="Edit">
            <LuPencil size={14} />
          </button>
          <button className="icon-btn size-8" onClick={remove} aria-label="Delete">
            <LuTrash2 size={14} />
          </button>
        </div>
      )}
    </div>
  );
}
