import type { TabId } from "@/lib/types";

type TabNavProps = {
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
};

const tabs: { id: TabId; label: string }[] = [
  { id: "trade-log", label: "Trade Log" },
  { id: "cookie-jar", label: "Cookie Jar" },
  { id: "dashboard", label: "Dashboard" },
  { id: "settings", label: "Settings" },
];

export default function TabNav({ activeTab, onTabChange }: TabNavProps) {
  return (
    <nav className="mb-10 flex flex-wrap gap-2 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-2 backdrop-blur">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          onClick={() => onTabChange(tab.id)}
          className={`rounded-xl px-4 py-2.5 text-sm font-medium transition ${
            activeTab === tab.id
              ? "bg-violet-600 text-white shadow-lg shadow-violet-900/30"
              : "text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100"
          }`}
        >
          {tab.label}
        </button>
      ))}
    </nav>
  );
}
