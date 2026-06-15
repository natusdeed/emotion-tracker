"use client";

import { computeDashboardStats } from "@/lib/calculations";
import { cardClassName } from "@/lib/constants";
import type { DailyLog, Trade } from "@/lib/types";

type DashboardTabProps = {
  trades: Trade[];
  dailyLogs: DailyLog[];
  isLoaded: boolean;
};

function StatCard({
  label,
  value,
  hint,
  accent = "text-zinc-100",
}: {
  label: string;
  value: string;
  hint: string;
  accent?: string;
}) {
  return (
    <div className={cardClassName}>
      <p className="text-sm font-medium text-zinc-400">{label}</p>
      <p className={`mt-2 text-4xl font-bold tabular-nums sm:text-5xl ${accent}`}>
        {value}
      </p>
      <p className="mt-2 text-xs text-zinc-500">{hint}</p>
    </div>
  );
}

export default function DashboardTab({
  trades,
  dailyLogs,
  isLoaded,
}: DashboardTabProps) {
  const stats = computeDashboardStats(trades, dailyLogs);

  return (
    <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <StatCard
        label="Rules Followed %"
        value={isLoaded ? `${stats.rulesPercent}%` : "—"}
        hint="Yes answers ÷ total trades"
        accent="text-violet-400"
      />
      <StatCard
        label="Total Trades"
        value={isLoaded ? String(stats.total) : "—"}
        hint="All trades in Supabase"
      />
      <StatCard
        label="Win Rate"
        value={isLoaded ? `${stats.winRate}%` : "—"}
        hint="Wins ÷ total trades"
        accent="text-emerald-400"
      />
      <StatCard
        label="Average R-Multiple"
        value={
          isLoaded
            ? stats.avgR == null
              ? "—"
              : stats.avgR.toFixed(2)
            : "—"
        }
        hint="Average R across all trades"
        accent="text-violet-400"
      />
      <StatCard
        label="Total R"
        value={
          isLoaded
            ? stats.totalR == null
              ? "—"
              : stats.totalR.toFixed(2)
            : "—"
        }
        hint="Sum of R-multiples"
        accent="text-violet-400"
      />
      <StatCard
        label="Cookie Jar Discipline %"
        value={
          isLoaded
            ? stats.cookieDiscipline == null
              ? "N/A"
              : `${stats.cookieDiscipline}%`
            : "—"
        }
        hint="Days you stopped properly when limit hit"
        accent="text-amber-400"
      />
    </section>
  );
}
