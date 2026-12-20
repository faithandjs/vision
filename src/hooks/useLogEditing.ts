"use client";
import { useState } from "react";
import { flushSync } from "react-dom";
import type { LogEntry } from "@/lib/types";

export const logEntryDomId = (id: string) => `log-${id}`;

/** Scrolls to something only if it's out of view (or under the header). */
function reveal(el: Element | null | undefined) {
  if (!el) return;
  const { top, bottom } = el.getBoundingClientRect();
  if (top >= 80 && bottom <= window.innerHeight - 16) return;
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ block: "center", behavior: still ? "auto" : "smooth" });
}

/** Which entry of a log is being changed. The editing itself happens in the log's own form. */
export function useLogEditing(entries: LogEntry[]) {
  const [id, setId] = useState<string | null>(null);
  // Looked up live, so deleting the entry also ends the edit.
  const editing = entries.find((e) => e.id === id) ?? null;

  const edit = (entry: LogEntry) => {
    // Render the form right away: phones only bring up the keyboard for a focus during the tap.
    flushSync(() => setId(entry.id));
    const form = document.querySelector("form[data-editing]");
    const box = form?.querySelector("textarea");
    box?.focus({ preventScroll: true });
    box?.setSelectionRange(box.value.length, box.value.length);
    reveal(form);
  };

  const stop = () => {
    setId(null);
    // Go back to the entry, wherever it is now (its date may have changed).
    setTimeout(() => {
      const el = id ? document.getElementById(logEntryDomId(id)) : null;
      if (!el) return;
      el.focus({ preventScroll: true });
      reveal(el);
      el.animate({ backgroundColor: ["color-mix(in oklab, var(--accent) 60%, transparent)", "transparent"] }, 1800);
    }, 60);
  };
  return { editing, edit, stop };
}
