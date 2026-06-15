"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import {
  countLossesOnDate,
  todayDateString,
} from "@/lib/calculations";
import {
  EMOTIONS,
  STOPPED_OPTIONS,
  cardClassName,
  inputClassName,
  labelClassName,
} from "@/lib/constants";
import { getSupabaseClient } from "@/lib/supabase";
import type {
  DailyLog,
  Emotion,
  Settings,
  StoppedWhenHit,
  Trade,
} from "@/lib/types";

type CookieJarTabProps = {
  trades: Trade[];
  settings: Settings | null;
  dailyLogs: DailyLog[];
  isLoaded: boolean;
  onRefresh: () => Promise<void>;
};

export default function CookieJarTab({
  trades,
  settings,
  dailyLogs,
  isLoaded,
  onRefresh,
}: CookieJarTabProps) {
  const today = todayDateString();
  const accountSize = settings?.account_size ?? 0;
  const dailyCookieLimit = settings?.daily_cookie_limit ?? 2;
  const cookieValue = accountSize > 0 ? accountSize * 0.01 : 0;

  const cookiesLostToday = useMemo(
    () => countLossesOnDate(trades, today),
    [trades, today]
  );

  const todayLog = useMemo(
    () => dailyLogs.find((log) => log.log_date === today) ?? null,
    [dailyLogs, today]
  );

  const hitLimit = cookiesLostToday >= dailyCookieLimit;

  const [stoppedWhenHit, setStoppedWhenHit] = useState<StoppedWhenHit>("NA");
  const [overallEmotion, setOverallEmotion] = useState<Emotion>("Calm");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (todayLog) {
      setStoppedWhenHit(todayLog.stopped_when_hit ?? "NA");
      setOverallEmotion((todayLog.overall_emotion as Emotion) ?? "Calm");
      setNotes(todayLog.notes ?? "");
    }
  }, [todayLog]);

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);

    try {
      const supabase = getSupabaseClient();
      const { error: upsertError } = await supabase.from("daily_log").upsert(
        {
          log_date: today,
          cookies_lost: cookiesLostToday,
          hit_daily_limit: hitLimit,
          stopped_when_hit: stoppedWhenHit,
          overall_emotion: overallEmotion,
          notes: notes.trim() || null,
        },
        { onConflict: "log_date" }
      );

      if (upsertError) throw upsertError;
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save daily log");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-8">
      {hitLimit && (
        <div className="rounded-2xl border border-amber-500/40 bg-gradient-to-r from-rose-950/80 to-amber-950/80 px-6 py-5 shadow-lg shadow-rose-950/40">
          <p className="text-sm font-semibold uppercase tracking-wider text-amber-300">
            Stop
          </p>
          <p className="mt-2 text-lg font-bold text-rose-100 sm:text-xl">
            STOP — You&apos;ve hit today&apos;s Cookie Jar limit. Close the
            laptop.
          </p>
          <p className="mt-2 text-sm text-amber-200/80">
            {cookiesLostToday} losing trade{cookiesLostToday === 1 ? "" : "s"}{" "}
            today (limit: {dailyCookieLimit}).
          </p>
        </div>
      )}

      <section className={`${cardClassName} grid gap-6 sm:grid-cols-3`}>
        <div>
          <p className="text-sm font-medium text-zinc-400">1 Cookie Value</p>
          <p className="mt-2 text-3xl font-bold tabular-nums text-violet-400">
            {isLoaded
              ? accountSize > 0
                ? `$${cookieValue.toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}`
                : "Set account size"
              : "—"}
          </p>
          <p className="mt-2 text-xs text-zinc-500">1% of account size</p>
        </div>

        <div>
          <p className="text-sm font-medium text-zinc-400">Daily Cookie Limit</p>
          <p className="mt-2 text-3xl font-bold tabular-nums text-zinc-100">
            {isLoaded ? dailyCookieLimit : "—"}
          </p>
          <p className="mt-2 text-xs text-zinc-500">Max losses per day</p>
        </div>

        <div>
          <p className="text-sm font-medium text-zinc-400">
            Cookies Lost Today
          </p>
          <p
            className={`mt-2 text-3xl font-bold tabular-nums ${
              hitLimit ? "text-rose-400" : "text-emerald-400"
            }`}
          >
            {isLoaded ? cookiesLostToday : "—"}
          </p>
          <p className="mt-2 text-xs text-zinc-500">
            Auto-counted from today&apos;s losing trades
          </p>
        </div>
      </section>

      <section className={`${cardClassName} sm:p-8`}>
        <h2 className="text-lg font-semibold">End-of-Day Log</h2>
        <p className="mt-1 text-sm text-zinc-400">
          Record how you handled discipline after the session.
        </p>

        <form onSubmit={handleSave} className="mt-6 space-y-6">
          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <label htmlFor="stoppedWhenHit" className={labelClassName}>
                Stopped When Hit
              </label>
              <select
                id="stoppedWhenHit"
                value={stoppedWhenHit}
                onChange={(e) =>
                  setStoppedWhenHit(e.target.value as StoppedWhenHit)
                }
                className={inputClassName}
              >
                {STOPPED_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="overallEmotion" className={labelClassName}>
                Overall Emotion
              </label>
              <select
                id="overallEmotion"
                value={overallEmotion}
                onChange={(e) =>
                  setOverallEmotion(e.target.value as Emotion)
                }
                className={inputClassName}
              >
                {EMOTIONS.map((emotion) => (
                  <option key={emotion} value={emotion}>
                    {emotion}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="notes" className={labelClassName}>
              Notes
            </label>
            <textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={4}
              className={inputClassName}
              placeholder="How did the day go? What will you do differently?"
            />
          </div>

          {error && (
            <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-violet-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-violet-500 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save Daily Log"}
          </button>
        </form>
      </section>
    </div>
  );
}
