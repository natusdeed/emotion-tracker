import type { Direction, Emotion, StoppedWhenHit, UrgeLevel } from "./types";

export const EMOTIONS: Emotion[] = [
  "Calm",
  "Confident",
  "Excited/Greedy",
  "Anxious/Fearful",
  "FOMO",
  "Bored",
  "Angry/Revenge",
  "Tired",
];

export const DIRECTIONS: Direction[] = ["Long", "Short"];
export const URGE_LEVELS: UrgeLevel[] = ["Low", "Medium", "High"];
export const STOPPED_OPTIONS: StoppedWhenHit[] = ["Y", "N", "NA"];

export const DEFAULT_MARKET = "MES";
export const DEFAULT_SETUP = "Pullback to 20EMA";
export const DEFAULT_DAILY_COOKIE_LIMIT = 2;

export const TABS = [
  { id: "trade-log" as const, label: "Trade Log" },
  { id: "cookie-jar" as const, label: "Cookie Jar" },
  { id: "dashboard" as const, label: "Dashboard" },
  { id: "settings" as const, label: "Settings" },
];

export const inputClassName =
  "mt-2 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-zinc-100 placeholder:text-zinc-600 outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20";

export const labelClassName = "block text-sm font-medium text-zinc-300";

export const cardClassName =
  "rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6 backdrop-blur";
