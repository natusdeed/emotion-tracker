import type { DailyLog, Direction, Result, Trade } from "./types";

export function calcRMultiple(
  direction: Direction,
  entry: number | null,
  stop: number | null,
  exit: number | null
): number | null {
  if (entry == null || stop == null || exit == null || entry === stop) {
    return null;
  }

  if (direction === "Long") {
    return (exit - entry) / (entry - stop);
  }

  if (direction === "Short") {
    return (entry - exit) / (stop - entry);
  }

  return null;
}

export function calcResult(rMultiple: number | null): Result | null {
  if (rMultiple == null) return null;
  if (rMultiple > 0) return "Win";
  if (rMultiple < 0) return "Loss";
  return "BE";
}

export function todayDateString(): string {
  return new Date().toISOString().slice(0, 10);
}

export function formatTradeDate(date: string) {
  const [year, month, day] = date.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function formatDateTime(iso: string) {
  return new Date(iso).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function countLossesOnDate(trades: Trade[], date: string): number {
  return trades.filter(
    (trade) => trade.trade_date === date && trade.result === "Loss"
  ).length;
}

export function computeDashboardStats(trades: Trade[], dailyLogs: DailyLog[]) {
  const total = trades.length;
  const rulesYes = trades.filter((t) => t.rules_followed === true).length;
  const rulesPercent = total === 0 ? 0 : Math.round((rulesYes / total) * 100);

  const wins = trades.filter((t) => t.result === "Win").length;
  const winRate = total === 0 ? 0 : Math.round((wins / total) * 100);

  const rValues = trades
    .map((t) => t.r_multiple)
    .filter((r): r is number => r != null);

  const avgR =
    rValues.length === 0
      ? null
      : Math.round(
          (rValues.reduce((sum, r) => sum + r, 0) / rValues.length) * 100
        ) / 100;

  const totalR =
    rValues.length === 0
      ? null
      : Math.round(rValues.reduce((sum, r) => sum + r, 0) * 100) / 100;

  let cookieDiscipline: number | null = null;
  if (dailyLogs.length > 0) {
    const goodDays = dailyLogs.filter(
      (log) => !(log.hit_daily_limit === true && log.stopped_when_hit === "N")
    ).length;
    cookieDiscipline = Math.round((goodDays / dailyLogs.length) * 100);
  }

  return {
    total,
    rulesPercent,
    winRate,
    avgR,
    totalR,
    cookieDiscipline,
  };
}
