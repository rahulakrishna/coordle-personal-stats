"use client";

import { WinProbBar } from "./WinProbBar";

interface WinStats {
  roundsRemaining: number;
  daysRemaining: number;
  pointsNeededToTieSushi: number;
  pointsNeededToTiePathiri: number;
  monkAvgPPR: number | null;
  sushiAvgPPR: number | null;
  pathiriAvgPPR: number | null;
  extraPPRNeededVsSushi: number | null;
  projectedMonk: number | null;
  projectedSushi: number | null;
  projectedPathiri: number | null;
  confidence: "none" | "low" | "medium" | "high";
  dataPoints: number;
}

interface SimResult {
  monkWinPct: number;
  sushiWinPct: number;
  pathiriWinPct: number;
  iterations: number;
}

interface Props {
  winStats: WinStats;
  simulation: SimResult | null;
  current: { monk: number; sushi: number; pathiri: number };
}

const CONFIDENCE_LABELS = {
  none: "No data yet",
  low: "Low confidence",
  medium: "Medium confidence",
  high: "High confidence",
};

const CONFIDENCE_COLORS = {
  none: "text-gray-500",
  low: "text-amber-500",
  medium: "text-blue-400",
  high: "text-emerald-400",
};

export function Insights({ winStats, simulation, current }: Props) {
  const { roundsRemaining, daysRemaining, pointsNeededToTieSushi, monkAvgPPR, sushiAvgPPR, extraPPRNeededVsSushi, projectedMonk, projectedSushi, projectedPathiri, confidence, dataPoints } = winStats;

  const pprNeededToTie = roundsRemaining > 0 ? pointsNeededToTieSushi / roundsRemaining : 0;

  return (
    <div className="p-4 space-y-5">
      <h2 className="text-xl font-bold text-white">Insights</h2>

      {/* Catch-up math */}
      <div className="bg-gray-800/60 border border-gray-700 rounded-xl p-4 space-y-3">
        <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-wide">Catch-Up Analysis</h3>

        <div className="space-y-2">
          <StatRow
            label="Rounds remaining"
            value={`${roundsRemaining} (~${daysRemaining}d)`}
          />
          <StatRow
            label="Gap to sushi"
            value={pointsNeededToTieSushi > 0 ? `${pointsNeededToTieSushi} pts behind` : `${Math.abs(pointsNeededToTieSushi)} pts ahead`}
            valueColor={pointsNeededToTieSushi > 0 ? "text-red-400" : "text-emerald-400"}
          />
          <StatRow
            label="PPR needed to tie"
            value={`+${pprNeededToTie.toFixed(2)} pts/round more than sushi`}
            valueColor="text-amber-400"
          />
          {monkAvgPPR !== null && (
            <StatRow
              label="Your actual PPR"
              value={`${monkAvgPPR.toFixed(2)} pts/round`}
              valueColor="text-blue-400"
            />
          )}
          {sushiAvgPPR !== null && (
            <StatRow
              label="Sushi's actual PPR"
              value={`${sushiAvgPPR.toFixed(2)} pts/round`}
              valueColor="text-gray-400"
            />
          )}
          {extraPPRNeededVsSushi !== null && monkAvgPPR !== null && (
            <div className={`text-sm p-2 rounded-lg text-center font-medium ${extraPPRNeededVsSushi <= 0 ? "bg-emerald-900/30 text-emerald-400" : "bg-red-900/30 text-red-400"}`}>
              {extraPPRNeededVsSushi <= 0
                ? `On track to overtake sushi!`
                : `Need ${extraPPRNeededVsSushi.toFixed(2)} more pts/round vs. current pace`}
            </div>
          )}
        </div>
      </div>

      {/* Projections */}
      {projectedMonk !== null && (
        <div className="bg-gray-800/60 border border-gray-700 rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-wide">Projected Finals</h3>
            <span className={`text-xs ${CONFIDENCE_COLORS[confidence]}`}>{CONFIDENCE_LABELS[confidence]}</span>
          </div>
          <div className="grid grid-cols-3 gap-2 text-center">
            <ProjectionCard name="monk" current={current.monk} projected={projectedMonk!} isMe />
            <ProjectionCard name="sushi" current={current.sushi} projected={projectedSushi!} />
            <ProjectionCard name="pathiri" current={current.pathiri} projected={projectedPathiri!} />
          </div>
        </div>
      )}

      {/* Win probability */}
      <div className="bg-gray-800/60 border border-gray-700 rounded-xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-wide">Win Probability</h3>
          <span className="text-xs text-gray-500">{dataPoints} data pts</span>
        </div>

        {simulation ? (
          <>
            <WinProbBar
              monkPct={simulation.monkWinPct}
              sushiPct={simulation.sushiWinPct}
              pathiriPct={simulation.pathiriWinPct}
            />
            <p className="text-xs text-gray-600 text-center">Monte Carlo · {simulation.iterations} simulations</p>
          </>
        ) : (
          <p className="text-sm text-gray-500 text-center py-2">
            Enter scores a few more times to enable win probability simulation.
          </p>
        )}
      </div>
    </div>
  );
}

function StatRow({ label, value, valueColor = "text-white" }: { label: string; value: string; valueColor?: string }) {
  return (
    <div className="flex justify-between items-center text-sm">
      <span className="text-gray-400">{label}</span>
      <span className={`font-mono font-medium ${valueColor}`}>{value}</span>
    </div>
  );
}

function ProjectionCard({ name, current, projected, isMe }: { name: string; current: number; projected: number; isMe?: boolean }) {
  const gain = projected - current;
  return (
    <div className={`rounded-lg p-3 ${isMe ? "bg-emerald-900/30 border border-emerald-700" : "bg-gray-700/40"}`}>
      <div className={`text-xs mb-1 capitalize ${isMe ? "text-emerald-400" : "text-gray-400"}`}>{name}</div>
      <div className="text-base font-bold font-mono text-white">{projected.toLocaleString()}</div>
      <div className="text-xs text-gray-500">+{gain.toLocaleString()}</div>
    </div>
  );
}
