"use client";

interface Props {
  monkPct: number;
  sushiPct: number;
  pathiriPct: number;
}

export function WinProbBar({ monkPct, sushiPct, pathiriPct }: Props) {
  return (
    <div className="space-y-2">
      <WinBar label="monk (you)" pct={monkPct} color="bg-emerald-500" />
      <WinBar label="sushi" pct={sushiPct} color="bg-red-400" />
      <WinBar label="pathiri" pct={pathiriPct} color="bg-amber-400" />
    </div>
  );
}

function WinBar({ label, pct, color }: { label: string; pct: number; color: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="w-20 text-sm text-right text-gray-400">{label}</span>
      <div className="flex-1 bg-gray-800 rounded-full h-4 overflow-hidden">
        <div
          className={`${color} h-4 rounded-full transition-all duration-500`}
          style={{ width: `${Math.max(pct, 2)}%` }}
        />
      </div>
      <span className="w-10 text-sm font-mono text-gray-300">{pct}%</span>
    </div>
  );
}
