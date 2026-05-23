"use client";

export type Tab = "leaderboard" | "enter" | "insights";

const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: "leaderboard", label: "Leaderboard", icon: "🏆" },
  { id: "enter", label: "Enter Scores", icon: "+" },
  { id: "insights", label: "Insights", icon: "📊" },
];

interface Props {
  active: Tab;
  onChange: (tab: Tab) => void;
}

export function BottomNav({ active, onChange }: Props) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-gray-900 border-t border-gray-800 flex">
      {TABS.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onChange(tab.id)}
          className={`flex-1 flex flex-col items-center justify-center py-3 gap-1 text-xs transition-colors ${
            active === tab.id ? "text-emerald-400" : "text-gray-600 hover:text-gray-400"
          }`}
        >
          <span className="text-lg leading-none">{tab.icon}</span>
          <span>{tab.label}</span>
        </button>
      ))}
    </nav>
  );
}
