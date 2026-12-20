"use client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useToast } from "@/context/ToastProvider";
import { deleteLogEntry, gratitudePath, saveLogEntry, setGratitudeAdded } from "@/firebase/logs";
import { useGratitude } from "@/hooks/useGratitude";
import { useLogEditing } from "@/hooks/useLogEditing";
import type { LogEntry } from "@/lib/types";
import LogComposer from "./LogComposer";
import LogMonths from "./LogMonths";
import LogPage from "./LogPage";
import ReminderSettings from "./ReminderSettings";

export default function GratitudePage() {
  const { uid, gratitude, loading } = useGratitude();
  const { editing, edit, stop } = useLogEditing(gratitude?.entries ?? []);
  const router = useRouter();
  const toast = useToast();

  useEffect(() => {
    if (!loading && !uid) router.replace("/signin?next=/journal/gratitude");
  }, [loading, uid, router]);

  const setAdded = async (added: boolean) => {
    if (!uid) return;
    try {
      await setGratitudeAdded(uid, added);
      if (!added) {
        toast("Taken off your journal. Your entries are kept if you add it again.");
        router.push("/journal");
      }
    } catch (err) {
      console.error(err);
      toast("Couldn't change that. Try again.", "error");
    }
  };

  const save = (entry: LogEntry) => saveLogEntry(gratitudePath(uid!), entry);

  return (
    <LogPage
      eyebrow="Gratitude log"
      title="What I'm grateful for"
      intro="Big or small, as often as you like."
      loading={loading || !uid || !gratitude}
      actions={gratitude?.added && <ReminderSettings />}
      composer={
        gratitude?.added && (
          <LogComposer editing={editing} onDone={stop} placeholder="Today I'm grateful for…" onSave={save} />
        )
      }
    >
      {uid && gratitude && !gratitude.added && (
        <div className="rounded-3xl border-2 border-dashed border-line px-6 py-16 text-center">
          <h2 className="font-display text-3xl">Not in your journal yet</h2>
          <button className="btn-primary mt-6" onClick={() => setAdded(true)}>
            Add the gratitude log
          </button>
        </div>
      )}
      {uid && gratitude?.added && (
        <>
          <LogMonths
            entries={gratitude.entries}
            empty="Your first one goes here."
            editing={editing}
            onEdit={edit}
            onDelete={(id) => deleteLogEntry(gratitudePath(uid), id)}
          />
          <p className="mt-10 text-center text-sm">
            <button onClick={() => setAdded(false)} className="text-muted underline-offset-4 hover:underline">
              Take this off my journal
            </button>
          </p>
        </>
      )}
    </LogPage>
  );
}
