"use client";
import { useEffect, useRef, useState } from "react";
import { LuBell, LuBellRing, LuLoaderCircle, LuX } from "react-icons/lu";
import { useAuth } from "@/context/AuthProvider";
import { useToast } from "@/context/ToastProvider";
import {
  loadReminder,
  pushSupport,
  remindHere,
  ReminderError,
  stopReminders,
  thisDevice,
  updateReminder,
} from "@/lib/push-client";
import type { ReminderStatus } from "@/lib/reminders";

// Monday first; values match Date.getDay().
const DAYS = [
  [1, "Mon"],
  [2, "Tue"],
  [3, "Wed"],
  [4, "Thu"],
  [5, "Fri"],
  [6, "Sat"],
  [0, "Sun"],
] as const;

function summary(days: number[], time: string) {
  const names = DAYS.filter(([d]) => days.includes(d)).map(([, name]) => name);
  return `${names.length === 7 ? "Every day" : names.join(", ")} at ${time}`;
}

/** Turns gratitude reminders on or off, and picks their days and time. */
export default function ReminderSettings() {
  const { user } = useAuth();
  const toast = useToast();
  const [status, setStatus] = useState<ReminderStatus | null>(null);
  const [device, setDevice] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  // Known once the settings are opened; it needs the browser.
  const [open, setOpen] = useState(false);
  const [failed, setFailed] = useState<string | null>(null);
  const ref = useRef<HTMLDialogElement>(null);
  const [busy, setBusy] = useState(false);
  const [days, setDays] = useState<number[]>(DAYS.map(([d]) => d));
  const [time, setTime] = useState("20:00");

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    Promise.all([loadReminder(user), thisDevice()]).then(
      ([loaded, id]) => {
        if (cancelled) return;
        setStatus(loaded);
        setDevice(id);
        if (loaded.schedule) {
          setDays(loaded.schedule.days);
          setTime(loaded.schedule.time);
        }
      },
      (err) => {
        if (cancelled) return;
        if (!(err instanceof ReminderError)) console.error(err);
        setProblem(
          err instanceof ReminderError && err.status === 503
            ? "Reminders aren't set up on this site yet."
            : "Couldn't load your reminder. Refresh to try again.",
        );
      },
    );
    return () => {
      cancelled = true;
    };
  }, [user]);

  const on = !!status?.schedule;
  const here = on && device !== null && status.devices.includes(device);
  const support = open ? pushSupport() : "yes";

  const run = async (action: () => Promise<ReminderStatus>, done: string) => {
    setBusy(true);
    setFailed(null);
    try {
      setStatus(await action());
      setDevice(await thisDevice());
      toast(done);
      ref.current?.close();
    } catch (err) {
      console.error(err);
      setFailed(err instanceof ReminderError ? err.message : "Couldn't change your reminder. Try again.");
    } finally {
      setBusy(false);
    }
  };

  if (!user) return null;
  const schedule = { days, time, tz: Intl.DateTimeFormat().resolvedOptions().timeZone };
  const Icon = on ? LuBellRing : LuBell;

  return (
    <>
      <button
        className="btn-outline"
        onClick={() => {
          setOpen(true);
          ref.current?.showModal();
        }}
      >
        <Icon size={14} /> {on ? summary(status.schedule!.days, status.schedule!.time) : "Set a reminder"}
      </button>
      <dialog
        ref={ref}
        onClose={() => setOpen(false)}
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
        aria-labelledby="reminder-title"
        className="m-auto w-[min(30rem,calc(100%-2rem))] rounded-3xl border-0 bg-surface p-6 text-left text-ink shadow-2xl ring-1 ring-line"
      >
        <div className="flex items-center justify-between gap-3">
          <h2 id="reminder-title" className="font-display text-3xl">
            Reminders
          </h2>
          <button className="icon-btn -mr-2" onClick={() => ref.current?.close()} aria-label="Close">
            <LuX size={18} />
          </button>
        </div>
        <p className="text-sm text-muted">
          {problem ??
            (!status
              ? "Checking…"
              : !on
                ? "Get a nudge to write something down."
                : here
                  ? "On for this device."
                  : "On, but not on this device.")}
        </p>

        {status && (
          <div className="mt-5 space-y-5">
            <fieldset>
              <legend className="label">Days</legend>
              <div className="flex flex-wrap gap-1.5">
                {DAYS.map(([day, name]) => {
                  const active = days.includes(day);
                  return (
                    <button
                      key={day}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setDays(active ? days.filter((d) => d !== day) : [...days, day])}
                      className={
                        "pill border px-3 py-1.5 text-sm font-medium transition " +
                        (active ? "border-accent bg-accent/25 text-ink" : "border-line text-muted hover:text-ink")
                      }
                    >
                      {name}
                    </button>
                  );
                })}
              </div>
            </fieldset>
            <div>
              <label htmlFor="reminder-time" className="label">
                Time
              </label>
              <input
                id="reminder-time"
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="input w-auto"
              />
            </div>

            {!here && support === "install" && (
              <p className="rounded-xl bg-surface-muted p-3 text-sm">
                To get reminders on an iPhone or iPad, tap Share, then Add to Home Screen, and open enVision from there.
              </p>
            )}
            {!here && support === "no" && (
              <p className="rounded-xl bg-surface-muted p-3 text-sm">This browser can&apos;t show notifications.</p>
            )}

            <div className="flex flex-wrap gap-2">
              {(here || on) && (
                <button
                  className={here ? "btn-accent" : "btn-outline"}
                  disabled={busy || !days.length || !time}
                  onClick={() => run(() => updateReminder(user, schedule), "Reminder updated.")}
                >
                  {busy && <LuLoaderCircle size={15} className="animate-spin" />} Save
                </button>
              )}
              {!here && support === "yes" && (
                <button
                  className="btn-accent"
                  disabled={busy || !days.length || !time}
                  onClick={() => run(() => remindHere(user, schedule, status.publicKey), "Reminders are on.")}
                >
                  {busy && <LuLoaderCircle size={15} className="animate-spin" />}
                  {on ? "Remind me on this device too" : "Turn on reminders"}
                </button>
              )}
              {on && (
                <button
                  className="btn-ghost text-danger"
                  disabled={busy}
                  onClick={() => run(() => stopReminders(user), "Reminders are off.")}
                >
                  Turn off
                </button>
              )}
            </div>
            {failed && (
              <p role="alert" className="text-sm text-danger">
                {failed}
              </p>
            )}
          </div>
        )}
      </dialog>
    </>
  );
}
