"use client";

import { useCallback, useEffect, useState } from "react";
import CookieJarTab from "@/components/CookieJarTab";
import DashboardTab from "@/components/DashboardTab";
import SettingsTab from "@/components/SettingsTab";
import TabNav from "@/components/TabNav";
import TradeLogTab from "@/components/TradeLogTab";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";
import type { DailyLog, Settings, TabId, Trade } from "@/lib/types";

export default function Home() {
  const [activeTab, setActiveTab] = useState<TabId>("trade-log");
  const [trades, setTrades] = useState<Trade[]>([]);
  const [dailyLogs, setDailyLogs] = useState<DailyLog[]>([]);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const refreshData = useCallback(async () => {
    if (!isSupabaseConfigured()) {
      setLoadError(
        "Supabase is not configured. Add your project URL and anon key to .env.local, then restart the dev server."
      );
      setIsLoaded(true);
      return;
    }

    try {
      const supabase = getSupabaseClient();

      const [tradesResult, dailyLogsResult, settingsResult] = await Promise.all([
        supabase
          .from("trades")
          .select("*")
          .order("trade_date", { ascending: false })
          .order("created_at", { ascending: false }),
        supabase
          .from("daily_log")
          .select("*")
          .order("log_date", { ascending: false }),
        supabase.from("settings").select("*").eq("id", 1).maybeSingle(),
      ]);

      if (tradesResult.error) throw tradesResult.error;
      if (dailyLogsResult.error) throw dailyLogsResult.error;
      if (settingsResult.error) throw settingsResult.error;

      setTrades((tradesResult.data ?? []) as Trade[]);
      setDailyLogs((dailyLogsResult.data ?? []) as DailyLog[]);
      setSettings((settingsResult.data as Settings | null) ?? null);
      setLoadError(null);
    } catch (err) {
      setLoadError(
        err instanceof Error ? err.message : "Failed to load journal data"
      );
    } finally {
      setIsLoaded(true);
    }
  }, []);

  useEffect(() => {
    void refreshData();
  }, [refreshData]);

  return (
    <main className="min-h-screen bg-[#0a0a0f] text-zinc-100">
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <header className="mb-10">
          <p className="text-sm font-medium uppercase tracking-widest text-violet-400">
            Trading Journal
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
            Emotion Tracker
          </h1>
          <p className="mt-2 max-w-2xl text-zinc-400">
            Log trades, track your cookie jar discipline, and review your
            performance — all saved to Supabase.
          </p>
        </header>

        {loadError && (
          <div className="mb-8 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-5 py-4 text-sm text-rose-200">
            {loadError}
          </div>
        )}

        <TabNav activeTab={activeTab} onTabChange={setActiveTab} />

        {activeTab === "trade-log" && (
          <TradeLogTab
            trades={trades}
            isLoaded={isLoaded}
            onRefresh={refreshData}
          />
        )}

        {activeTab === "cookie-jar" && (
          <CookieJarTab
            trades={trades}
            settings={settings}
            dailyLogs={dailyLogs}
            isLoaded={isLoaded}
            onRefresh={refreshData}
          />
        )}

        {activeTab === "dashboard" && (
          <DashboardTab
            trades={trades}
            dailyLogs={dailyLogs}
            isLoaded={isLoaded}
          />
        )}

        {activeTab === "settings" && (
          <SettingsTab
            settings={settings}
            isLoaded={isLoaded}
            onRefresh={refreshData}
          />
        )}
      </div>
    </main>
  );
}
