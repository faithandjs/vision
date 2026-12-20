"use client";
import { useSyncExternalStore } from "react";
import { todayIso } from "@/lib/board";

function subscribe(cb: () => void) {
  const timer = setInterval(cb, 30_000);
  document.addEventListener("visibilitychange", cb);
  return () => {
    clearInterval(timer);
    document.removeEventListener("visibilitychange", cb);
  };
}

/** Today's local date (yyyy-mm-dd), updating if the page is open past midnight. */
export const useToday = () => useSyncExternalStore(subscribe, todayIso, () => "2000-01-01");
