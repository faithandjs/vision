"use client";
import { useEffect, useRef, useState } from "react";
import { LuLoaderCircle, LuX } from "react-icons/lu";
import { useBoard } from "@/context/BoardProvider";
import { useToast } from "@/context/ToastProvider";
import { readStored, writeStored } from "@/hooks/usePersistentState";
import { normalizeCard } from "@/lib/board";
import { parseDraft, serializeDraft } from "@/lib/drafts";
import type { BoardCard } from "@/lib/types";
import { CardFields, cardToDraft, draftToRawCard, validateCard, type DraftCard } from "./BoardEditor";

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const toCard = (d: DraftCard) => normalizeCard(draftToRawCard(d))!;

/** Edits one card without leaving the board. Render it only while editing. */
export default function CardEditDialog({
  year,
  index,
  card,
  onClose,
}: {
  year: number;
  index: number;
  card: BoardCard;
  onClose: () => void;
}) {
  const { boards, save, draftKeyFor } = useBoard();
  const toast = useToast();
  const ref = useRef<HTMLDialogElement>(null);
  // The card as it was when editing began, to notice changes made on another device.
  const [original] = useState(card);
  const [draft, setDraft] = useState(() => cardToDraft(card));
  const [attempted, setAttempted] = useState(false);
  const [saving, setSaving] = useState(false);

  const dirty = !same(toCard(draft), toCard(cardToDraft(original)));
  const errors = attempted ? (validateCard(draft) ?? undefined) : undefined;

  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal();
  }, []);

  // Warn before a reload or closed tab throws the changes away.
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const mayClose = () => !saving && (!dirty || window.confirm("Discard your changes to this card?"));

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setAttempted(true);
    if (validateCard(draft)) {
      requestAnimationFrame(() => ref.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
      return;
    }
    const board = boards.find((b) => b.year === year)?.board;
    if (!board || !same(board.data[index], original)) {
      toast("This card changed somewhere else. Close it and open it again.", "error");
      return;
    }
    const next = toCard(draft);
    setSaving(true);
    try {
      await save(year, { ...board, data: board.data.map((c, i) => (i === index ? next : c)) });
    } catch (err) {
      console.error(err);
      toast("Couldn't save this card. Try again.", "error");
      setSaving(false);
      return;
    }
    // An unsaved draft of the whole board still has the old card, and would undo
    // this edit when saved. Update it there too, unless the draft changed that card itself.
    const key = draftKeyFor(year);
    const pending = parseDraft(readStored(key))?.board;
    const at = pending ? pending.data.findIndex((c) => same(c, original)) : -1;
    if (pending && at >= 0) {
      writeStored(key, serializeDraft({ ...pending, data: pending.data.map((c, i) => (i === at ? next : c)) }));
    }
    toast("Card saved.");
    onClose();
  }

  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        if (e.target !== e.currentTarget) return;
        e.preventDefault();
        if (mayClose()) onClose();
      }}
      onClose={onClose}
      aria-labelledby="edit-card-title"
      className="m-auto max-h-[calc(100dvh-2rem)] w-[min(48rem,calc(100%-2rem))] overflow-hidden rounded-3xl border-0 bg-surface p-0 text-ink shadow-2xl ring-1 ring-line"
    >
      <form noValidate onSubmit={handleSave} className="flex max-h-[calc(100dvh-2rem)] flex-col">
        <header className="flex items-center gap-3 border-b border-line px-5 py-3 sm:px-6">
          <h2 id="edit-card-title" className="flex-1 font-display text-3xl leading-tight">
            Edit card
          </h2>
          <button type="button" onClick={() => mayClose() && onClose()} className="icon-btn -mr-2" aria-label="Close">
            <LuX size={18} />
          </button>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto">
          <CardFields
            card={draft}
            errors={errors}
            onChange={(patch) => setDraft((d) => ({ ...d, ...patch }))}
          />
        </div>
        <footer className="flex justify-end gap-2 border-t border-line px-5 py-3 sm:px-6">
          <button type="button" onClick={() => mayClose() && onClose()} className="btn-ghost">
            Cancel
          </button>
          <button type="submit" disabled={saving || !dirty} className="btn-accent px-6">
            {saving && <LuLoaderCircle size={16} className="animate-spin" />}
            Save card
          </button>
        </footer>
      </form>
    </dialog>
  );
}
