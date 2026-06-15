"use client";

import { FormEvent, useEffect, useState } from "react";
import {
  DEFAULT_DAILY_COOKIE_LIMIT,
  cardClassName,
  inputClassName,
  labelClassName,
} from "@/lib/constants";
import { getSupabaseClient } from "@/lib/supabase";
import type { Settings } from "@/lib/types";

type SettingsTabProps = {
  settings: Settings | null;
  isLoaded: boolean;
  onRefresh: () => Promise<void>;
};

export default function SettingsTab({
  settings,
  isLoaded,
  onRefresh,
}: SettingsTabProps) {
  const [accountSize, setAccountSize] = useState("0");
  const [dailyCookieLimit, setDailyCookieLimit] = useState(
    String(DEFAULT_DAILY_COOKIE_LIMIT)
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (settings) {
      setAccountSize(String(settings.account_size));
      setDailyCookieLimit(String(settings.daily_cookie_limit));
    }
  }, [settings]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSaved(false);
    setSaving(true);

    const parsedAccountSize = Number(accountSize);
    const parsedLimit = Number(dailyCookieLimit);

    if (!Number.isFinite(parsedAccountSize) || parsedAccountSize < 0) {
      setError("Account size must be a valid number.");
      setSaving(false);
      return;
    }

    if (!Number.isInteger(parsedLimit) || parsedLimit < 1) {
      setError("Daily cookie limit must be a whole number of at least 1.");
      setSaving(false);
      return;
    }

    try {
      const supabase = getSupabaseClient();
      const { error: upsertError } = await supabase.from("settings").upsert(
        {
          id: 1,
          account_size: parsedAccountSize,
          daily_cookie_limit: parsedLimit,
        },
        { onConflict: "id" }
      );

      if (upsertError) throw upsertError;
      await onRefresh();
      setSaved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save settings");
    } finally {
      setSaving(false);
    }
  }

  const cookieValue =
    Number(accountSize) > 0 ? Number(accountSize) * 0.01 : null;

  return (
    <section className={`${cardClassName} max-w-2xl sm:p-8`}>
      <h2 className="text-lg font-semibold">Journal Settings</h2>
      <p className="mt-1 text-sm text-zinc-400">
        Configure your account size and daily cookie jar limit. One cookie
        equals 1% of your account.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-6">
        <div>
          <label htmlFor="accountSize" className={labelClassName}>
            Account Size ($)
          </label>
          <input
            id="accountSize"
            type="number"
            min="0"
            step="0.01"
            value={accountSize}
            onChange={(e) => setAccountSize(e.target.value)}
            className={inputClassName}
            required
          />
          {cookieValue != null && cookieValue > 0 && (
            <p className="mt-2 text-sm text-zinc-500">
              1 cookie = $
              {cookieValue.toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="dailyCookieLimit" className={labelClassName}>
            Daily Cookie Limit
          </label>
          <input
            id="dailyCookieLimit"
            type="number"
            min="1"
            step="1"
            value={dailyCookieLimit}
            onChange={(e) => setDailyCookieLimit(e.target.value)}
            className={inputClassName}
            required
          />
          <p className="mt-2 text-sm text-zinc-500">
            Number of losing trades allowed per day before the stop banner
            appears.
          </p>
        </div>

        {error && (
          <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
            {error}
          </p>
        )}

        {saved && (
          <p className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
            Settings saved successfully.
          </p>
        )}

        <button
          type="submit"
          disabled={saving || !isLoaded}
          className="rounded-xl bg-violet-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-violet-500 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving ? "Saving..." : "Save Settings"}
        </button>
      </form>
    </section>
  );
}
