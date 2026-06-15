import type { Emotion, UrgeLevel } from "@/lib/types";

export function emotionBadgeClass(emotion: string) {
  switch (emotion) {
    case "Calm":
    case "Confident":
      return "bg-emerald-500/15 text-emerald-300 border-emerald-500/30";
    case "FOMO":
    case "Excited/Greedy":
      return "bg-amber-500/15 text-amber-300 border-amber-500/30";
    case "Anxious/Fearful":
    case "Angry/Revenge":
      return "bg-rose-500/15 text-rose-300 border-rose-500/30";
    case "Bored":
    case "Tired":
      return "bg-slate-500/15 text-slate-300 border-slate-500/30";
    default:
      return "bg-zinc-500/15 text-zinc-300 border-zinc-500/30";
  }
}

export function urgeBadgeClass(urge: UrgeLevel) {
  switch (urge) {
    case "Low":
      return "bg-emerald-500/15 text-emerald-300 border-emerald-500/30";
    case "Medium":
      return "bg-amber-500/15 text-amber-300 border-amber-500/30";
    case "High":
      return "bg-rose-500/15 text-rose-300 border-rose-500/30";
  }
}

export function resultBadgeClass(result: string | null) {
  switch (result) {
    case "Win":
      return "bg-emerald-500/15 text-emerald-300 border-emerald-500/30";
    case "Loss":
      return "bg-rose-500/15 text-rose-300 border-rose-500/30";
    case "BE":
      return "bg-slate-500/15 text-slate-300 border-slate-500/30";
    default:
      return "bg-zinc-500/15 text-zinc-300 border-zinc-500/30";
  }
}

export function Badge({
  children,
  className,
}: {
  children: React.ReactNode;
  className: string;
}) {
  return (
    <span
      className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium ${className}`}
    >
      {children}
    </span>
  );
}

export function EmotionBadge({ emotion }: { emotion: Emotion | string }) {
  return <Badge className={emotionBadgeClass(emotion)}>{emotion}</Badge>;
}

export function UrgeBadge({ urge }: { urge: UrgeLevel }) {
  return <Badge className={urgeBadgeClass(urge)}>{urge}</Badge>;
}

export function ResultBadge({ result }: { result: string | null }) {
  return <Badge className={resultBadgeClass(result)}>{result ?? "—"}</Badge>;
}
