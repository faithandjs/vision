import { groupLog } from "@/lib/board";
import type { LogEntry } from "@/lib/types";
import LogDays, { type LogActions } from "./LogDays";

// A color (OKLCH hue) for each month, so it looks the same every year.
// Neighboring months are kept well apart.
const MONTH_STYLES: [name: string, hue: number][] = [
  ["January", 245],
  ["February", 355],
  ["March", 150],
  ["April", 305],
  ["May", 120],
  ["June", 85],
  ["July", 215],
  ["August", 40],
  ["September", 275],
  ["October", 60],
  ["November", 335],
  ["December", 165],
];

/** A whole log, newest first, with every month in its own colored block. */
export default function LogMonths({
  entries,
  empty,
  ...actions
}: LogActions & {
  entries: LogEntry[];
  empty: string;
}) {
  if (entries.length === 0) {
    return (
      <p className="rounded-3xl border-2 border-dashed border-line px-6 py-20 text-center text-lg text-muted">
        {empty}
      </p>
    );
  }
  return (
    <div className="space-y-5">
      {groupLog(entries, "month").map(({ key, entries }) => {
        const [name, hue] = MONTH_STYLES[Number(key.slice(5)) - 1];
        return (
          <section
            key={key}
            aria-labelledby={`month-${key}`}
            style={{ "--hue": hue } as React.CSSProperties}
            className="log-month rounded-3xl border p-5 sm:p-8 lg:grid lg:grid-cols-[13.5rem_1fr] lg:gap-6"
          >
            <header className="mb-6 flex items-baseline justify-between gap-3 lg:sticky lg:top-24 lg:mb-0 lg:block lg:self-start">
              <h2 id={`month-${key}`} className="font-display text-4xl leading-tight">
                {name}
              </h2>
              <p className="text-sm whitespace-nowrap text-ink/80 tabular-nums lg:mt-1">
                {key.slice(0, 4)} · {entries.length} {entries.length === 1 ? "note" : "notes"}
              </p>
            </header>
            <LogDays entries={entries} caption="weekday" columns className="-mb-5" {...actions} />
          </section>
        );
      })}
    </div>
  );
}
