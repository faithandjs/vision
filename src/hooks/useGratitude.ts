"use client";
import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthProvider";
import { useToast } from "@/context/ToastProvider";
import { subscribeToGratitude, type Gratitude } from "@/firebase/logs";

/** The signed-in user's gratitude log, live. `gratitude` is null when signed out or still loading. */
export function useGratitude() {
  const { user, loading: authLoading } = useAuth();
  const toast = useToast();
  const uid = user?.uid ?? null;
  const [remote, setRemote] = useState<{ uid: string; gratitude: Gratitude } | null>(null);

  useEffect(() => {
    if (!uid) return;
    return subscribeToGratitude(
      uid,
      (gratitude) => setRemote({ uid, gratitude }),
      (err) => {
        console.error(err);
        toast("Couldn't load your gratitude log.", "error");
        setRemote({ uid, gratitude: { added: false, entries: [] } });
      },
    );
  }, [uid, toast]);

  const gratitude = remote && remote.uid === uid ? remote.gratitude : null;
  return { uid, gratitude, loading: authLoading || (uid !== null && !gratitude) };
}
