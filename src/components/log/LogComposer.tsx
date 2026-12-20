"use client";
import { useId, useState } from "react";
import { LuLoaderCircle, LuPlus } from "react-icons/lu";
import { useToday } from "@/hooks/useToday";
import { isIsoDate, newEntryId } from "@/lib/board";
import type { LogEntry } from "@/lib/types";

/** The one place to write in a log. While an entry is being edited it holds that entry instead of a new one. */
export default function LogComposer({
  editing,
  onDone,
  placeholder,
  onSave,
}: {
  editing: LogEntry | null;
  onDone: () => void;
  placeholder: string;
  onSave: (entry: LogEntry) => Promise<void>;
}) {
  return (
    <>
      {/* Hidden rather than removed, so a half-written new entry is still there afterwards. */}
      <div hidden={editing !== null}>
        <LogForm placeholder={placeholder} submitLabel="Add" onSubmit={onSave} />
      </div>
      {editing && (
        <LogForm
          key={editing.id}
          initial={editing}
          placeholder={placeholder}
          submitLabel="Save"
          onSubmit={onSave}
          onDone={onDone}
        />
      )}
    </>
  );
}

function LogForm({
  initial,
  placeholder,
  submitLabel,
  onSubmit,
  onDone,
}: {
  initial?: LogEntry;
  placeholder: string;
  submitLabel: string;
  onSubmit: (entry: LogEntry) => Promise<void>;
  onDone?: () => void;
}) {
  const id = useId();
  const today = useToday();
  const [text, setText] = useState(initial?.text ?? "");
  // Until you pick a date it's today, even if the page stays open overnight.
  const [picked, setPicked] = useState(initial?.date ?? "");
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const date = picked || today;
  const ready = text.trim() !== "" && isIsoDate(date) && date <= today && !busy;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ready) return;
    setBusy(true);
    setFailed(false);
    try {
      await onSubmit({ id: initial?.id ?? newEntryId(), date, text });
      if (!initial) {
        setText("");
        setPicked("");
      }
      onDone?.();
    } catch (err) {
      console.error(err);
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} data-editing={initial ? "" : undefined} aria-label={initial ? "Edit note" : "New note"}>
      <label htmlFor={`${id}-text`} className="sr-only">
        {placeholder}
      </label>
      <textarea
        id={`${id}-text`}
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) submit(e);
          if (e.key === "Escape" && onDone) {
            // Only stop editing; don't close a dialog this might be in.
            e.preventDefault();
            onDone();
          }
        }}
        rows={2}
        placeholder={placeholder}
        className="input field-sizing-content min-h-18 resize-none"
      />
      <div className="mt-2 flex items-center gap-2">
        <label htmlFor={`${id}-date`} className="sr-only">
          Date
        </label>
        <input
          id={`${id}-date`}
          type="date"
          value={date}
          max={today}
          onChange={(e) => setPicked(e.target.value)}
          className="input w-auto py-2"
        />
        <span className="flex-1" />
        {onDone && (
          <button type="button" onClick={onDone} className="btn-ghost">
            Cancel
          </button>
        )}
        <button type="submit" disabled={!ready} className="btn-accent">
          {busy ? <LuLoaderCircle size={15} className="animate-spin" /> : !initial && <LuPlus size={15} />}
          {submitLabel}
        </button>
      </div>
      {/* Not a toast: those sit behind an open dialog. */}
      {failed && (
        <p role="alert" className="mt-2 text-sm text-danger">
          Couldn&apos;t save that. Try again.
        </p>
      )}
    </form>
  );
}
