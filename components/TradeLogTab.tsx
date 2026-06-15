"use client";

import { FormEvent, useMemo, useState } from "react";
import {
  EmotionBadge,
  ResultBadge,
  UrgeBadge,
} from "@/components/Badges";
import {
  calcRMultiple,
  calcResult,
  formatDateTime,
  formatTradeDate,
} from "@/lib/calculations";
import {
  DEFAULT_MARKET,
  DEFAULT_SETUP,
  DIRECTIONS,
  EMOTIONS,
  URGE_LEVELS,
  cardClassName,
  inputClassName,
  labelClassName,
} from "@/lib/constants";
import { getSupabaseClient } from "@/lib/supabase";
import type { Direction, Emotion, Trade, UrgeLevel } from "@/lib/types";

type TradeLogTabProps = {
  trades: Trade[];
  isLoaded: boolean;
  onRefresh: () => Promise<void>;
};

function parseNumber(value: string): number | null {
  if (value.trim() === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function todayInputValue() {
  return new Date().toISOString().slice(0, 10);
}

export default function TradeLogTab({
  trades,
  isLoaded,
  onRefresh,
}: TradeLogTabProps) {
  const [tradeDate, setTradeDate] = useState(todayInputValue);
  const [market, setMarket] = useState(DEFAULT_MARKET);
  const [direction, setDirection] = useState<Direction>("Long");
  const [setup, setSetup] = useState(DEFAULT_SETUP);
  const [entryPrice, setEntryPrice] = useState("");
  const [stopLoss, setStopLoss] = useState("");
  const [targetPrice, setTargetPrice] = useState("");
  const [exitPrice, setExitPrice] = useState("");
  const [rulesFollowed, setRulesFollowed] = useState(true);
  const [emotionBefore, setEmotionBefore] = useState<Emotion>("Calm");
  const [emotionAfter, setEmotionAfter] = useState<Emotion>("Calm");
  const [revengeUrge, setRevengeUrge] = useState<UrgeLevel>("Low");
  const [mistake, setMistake] = useState("");
  const [lesson, setLesson] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const entry = parseNumber(entryPrice);
  const stop = parseNumber(stopLoss);
  const exit = parseNumber(exitPrice);

  const rMultiple = useMemo(
    () => calcRMultiple(direction, entry, stop, exit),
    [direction, entry, stop, exit]
  );
  const result = useMemo(() => calcResult(rMultiple), [rMultiple]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);

    try {
      const supabase = getSupabaseClient();
      const { error: insertError } = await supabase.from("trades").insert({
        trade_date: tradeDate,
        market: market.trim() || DEFAULT_MARKET,
        direction,
        setup: setup.trim() || null,
        entry_price: entry,
        stop_loss: stop,
        target_price: parseNumber(targetPrice),
        exit_price: exit,
        result,
        r_multiple: rMultiple,
        rules_followed: rulesFollowed,
        emotion_before: emotionBefore,
        emotion_after: emotionAfter,
        revenge_urge: revengeUrge,
        mistake: mistake.trim() || null,
        lesson: lesson.trim() || null,
      });

      if (insertError) throw insertError;

      await onRefresh();
      setTradeDate(todayInputValue());
      setMarket(DEFAULT_MARKET);
      setDirection("Long");
      setSetup(DEFAULT_SETUP);
      setEntryPrice("");
      setStopLoss("");
      setTargetPrice("");
      setExitPrice("");
      setRulesFollowed(true);
      setEmotionBefore("Calm");
      setEmotionAfter("Calm");
      setRevengeUrge("Low");
      setMistake("");
      setLesson("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save trade");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-10">
      <section className={`${cardClassName} sm:p-8`}>
        <h2 className="text-lg font-semibold">Log a New Trade</h2>
        <p className="mt-1 text-sm text-zinc-400">
          Capture setup, prices, and your emotional state before and after.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-6">
          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <label htmlFor="tradeDate" className={labelClassName}>
                Date
              </label>
              <input
                id="tradeDate"
                type="date"
                value={tradeDate}
                onChange={(e) => setTradeDate(e.target.value)}
                className={inputClassName}
                required
              />
            </div>

            <div>
              <label htmlFor="market" className={labelClassName}>
                Market
              </label>
              <input
                id="market"
                type="text"
                value={market}
                onChange={(e) => setMarket(e.target.value)}
                className={inputClassName}
                required
              />
            </div>
          </div>

          <fieldset>
            <legend className={labelClassName}>Direction</legend>
            <div className="mt-3 flex gap-4">
              {DIRECTIONS.map((option) => (
                <label
                  key={option}
                  className={`flex cursor-pointer items-center gap-2 rounded-xl border px-4 py-3 transition ${
                    direction === option
                      ? option === "Long"
                        ? "border-emerald-500/50 bg-emerald-500/10"
                        : "border-rose-500/50 bg-rose-500/10"
                      : "border-zinc-700 bg-zinc-950 hover:border-zinc-600"
                  }`}
                >
                  <input
                    type="radio"
                    name="direction"
                    value={option}
                    checked={direction === option}
                    onChange={() => setDirection(option)}
                    className="accent-violet-500"
                  />
                  <span className="text-sm font-medium">{option}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <div>
            <label htmlFor="setup" className={labelClassName}>
              Setup
            </label>
            <input
              id="setup"
              type="text"
              value={setup}
              onChange={(e) => setSetup(e.target.value)}
              className={inputClassName}
            />
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { id: "entryPrice", label: "Entry Price", value: entryPrice, set: setEntryPrice },
              { id: "stopLoss", label: "Stop Loss", value: stopLoss, set: setStopLoss },
              { id: "targetPrice", label: "Target", value: targetPrice, set: setTargetPrice },
              { id: "exitPrice", label: "Exit Price", value: exitPrice, set: setExitPrice },
            ].map((field) => (
              <div key={field.id}>
                <label htmlFor={field.id} className={labelClassName}>
                  {field.label}
                </label>
                <input
                  id={field.id}
                  type="number"
                  step="any"
                  value={field.value}
                  onChange={(e) => field.set(e.target.value)}
                  className={inputClassName}
                />
              </div>
            ))}
          </div>

          <div className="grid gap-4 rounded-xl border border-zinc-800 bg-zinc-950/70 p-4 sm:grid-cols-2">
            <div>
              <p className="text-xs uppercase tracking-wider text-zinc-500">
                R-Multiple (auto)
              </p>
              <p className="mt-1 text-2xl font-bold tabular-nums text-violet-400">
                {rMultiple == null ? "—" : rMultiple.toFixed(2)}
              </p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wider text-zinc-500">
                Result (auto)
              </p>
              <div className="mt-2">
                <ResultBadge result={result} />
              </div>
            </div>
          </div>

          <fieldset>
            <legend className={labelClassName}>Rules Followed</legend>
            <div className="mt-3 flex gap-4">
              {[
                { label: "Yes", value: true },
                { label: "No", value: false },
              ].map((option) => (
                <label
                  key={option.label}
                  className={`flex cursor-pointer items-center gap-2 rounded-xl border px-4 py-3 transition ${
                    rulesFollowed === option.value
                      ? option.value
                        ? "border-emerald-500/50 bg-emerald-500/10"
                        : "border-rose-500/50 bg-rose-500/10"
                      : "border-zinc-700 bg-zinc-950 hover:border-zinc-600"
                  }`}
                >
                  <input
                    type="radio"
                    name="rulesFollowed"
                    checked={rulesFollowed === option.value}
                    onChange={() => setRulesFollowed(option.value)}
                    className="accent-violet-500"
                  />
                  <span className="text-sm font-medium">{option.label}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <label htmlFor="emotionBefore" className={labelClassName}>
                Emotion at Entry
              </label>
              <select
                id="emotionBefore"
                value={emotionBefore}
                onChange={(e) => setEmotionBefore(e.target.value as Emotion)}
                className={inputClassName}
              >
                {EMOTIONS.map((emotion) => (
                  <option key={emotion} value={emotion}>
                    {emotion}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="emotionAfter" className={labelClassName}>
                Emotion After
              </label>
              <select
                id="emotionAfter"
                value={emotionAfter}
                onChange={(e) => setEmotionAfter(e.target.value as Emotion)}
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
            <label htmlFor="revengeUrge" className={labelClassName}>
              Urge to Revenge Trade
            </label>
            <select
              id="revengeUrge"
              value={revengeUrge}
              onChange={(e) => setRevengeUrge(e.target.value as UrgeLevel)}
              className={inputClassName}
            >
              {URGE_LEVELS.map((level) => (
                <option key={level} value={level}>
                  {level}
                </option>
              ))}
            </select>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <label htmlFor="mistake" className={labelClassName}>
                Mistake (optional)
              </label>
              <input
                id="mistake"
                type="text"
                value={mistake}
                onChange={(e) => setMistake(e.target.value)}
                className={inputClassName}
              />
            </div>

            <div>
              <label htmlFor="lesson" className={labelClassName}>
                Lesson Learned (optional)
              </label>
              <input
                id="lesson"
                type="text"
                value={lesson}
                onChange={(e) => setLesson(e.target.value)}
                className={inputClassName}
              />
            </div>
          </div>

          {error && (
            <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="w-full rounded-xl bg-violet-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-violet-500 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
          >
            {saving ? "Saving..." : "Save Trade"}
          </button>
        </form>
      </section>

      <section className={`${cardClassName} overflow-hidden p-0`}>
        <div className="border-b border-zinc-800 px-6 py-5">
          <h2 className="text-lg font-semibold">Trade History</h2>
          <p className="mt-1 text-sm text-zinc-400">
            {!isLoaded
              ? "Loading trades..."
              : trades.length === 0
                ? "No trades logged yet."
                : `${trades.length} trade${trades.length === 1 ? "" : "s"} recorded`}
          </p>
        </div>

        {trades.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-zinc-800 text-xs uppercase tracking-wider text-zinc-500">
                  <th className="px-4 py-4 font-medium">Date</th>
                  <th className="px-4 py-4 font-medium">Market</th>
                  <th className="px-4 py-4 font-medium">Dir</th>
                  <th className="px-4 py-4 font-medium">Result</th>
                  <th className="px-4 py-4 font-medium">R</th>
                  <th className="px-4 py-4 font-medium">Rules</th>
                  <th className="px-4 py-4 font-medium">Emotion</th>
                  <th className="px-4 py-4 font-medium">Urge</th>
                  <th className="px-4 py-4 font-medium">Logged</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/80">
                {trades.map((trade) => (
                  <tr key={trade.id} className="transition hover:bg-zinc-800/30">
                    <td className="px-4 py-4 whitespace-nowrap text-zinc-300">
                      {formatTradeDate(trade.trade_date)}
                    </td>
                    <td className="px-4 py-4 font-medium text-zinc-100">
                      {trade.market}
                    </td>
                    <td className="px-4 py-4 text-zinc-300">{trade.direction}</td>
                    <td className="px-4 py-4">
                      <ResultBadge result={trade.result} />
                    </td>
                    <td className="px-4 py-4 tabular-nums text-zinc-300">
                      {trade.r_multiple == null
                        ? "—"
                        : trade.r_multiple.toFixed(2)}
                    </td>
                    <td className="px-4 py-4">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                          trade.rules_followed
                            ? "border-emerald-500/30 bg-emerald-500/15 text-emerald-300"
                            : "border-rose-500/30 bg-rose-500/15 text-rose-300"
                        }`}
                      >
                        {trade.rules_followed ? "Yes" : "No"}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      {trade.emotion_before ? (
                        <EmotionBadge emotion={trade.emotion_before} />
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="px-4 py-4">
                      {trade.revenge_urge ? (
                        <UrgeBadge urge={trade.revenge_urge} />
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-zinc-500">
                      {formatDateTime(trade.created_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="px-6 py-12 text-center text-sm text-zinc-500">
            Your trade history will appear here after you save your first entry.
          </div>
        )}
      </section>
    </div>
  );
}
