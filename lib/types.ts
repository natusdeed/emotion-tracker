export type Direction = "Long" | "Short";
export type Result = "Win" | "Loss" | "BE";
export type UrgeLevel = "Low" | "Medium" | "High";
export type StoppedWhenHit = "Y" | "N" | "NA";
export type Emotion =
  | "Calm"
  | "Confident"
  | "Excited/Greedy"
  | "Anxious/Fearful"
  | "FOMO"
  | "Bored"
  | "Angry/Revenge"
  | "Tired";

export type Trade = {
  id: string;
  created_at: string;
  trade_date: string;
  market: string;
  direction: Direction;
  setup: string | null;
  entry_price: number | null;
  stop_loss: number | null;
  target_price: number | null;
  exit_price: number | null;
  result: Result | null;
  r_multiple: number | null;
  rules_followed: boolean | null;
  emotion_before: string | null;
  emotion_after: string | null;
  revenge_urge: UrgeLevel | null;
  mistake: string | null;
  lesson: string | null;
};

export type DailyLog = {
  id: string;
  log_date: string;
  cookies_lost: number;
  daily_pnl: number | null;
  hit_daily_limit: boolean | null;
  stopped_when_hit: StoppedWhenHit | null;
  overall_emotion: string | null;
  notes: string | null;
};

export type Settings = {
  id: number;
  account_size: number;
  daily_cookie_limit: number;
};

export type TabId = "trade-log" | "cookie-jar" | "dashboard" | "settings";
