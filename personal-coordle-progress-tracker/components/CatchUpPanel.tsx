"use client";

import { useState } from "react";

interface WinStats {
  roundsRemaining: number;
  daysRemaining: number;
  pointsNeededToTieSushi: number;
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

interface Props {
  winStats: WinStats;
  current: { monk: number; sushi: number; pathiri: number };
}

const CONFIDENCE_LABELS: Record<string, string | null> = {
  none: null,
  low: "low confidence",
  medium: "medium confidence",
  high: "high confidence",
};

const CONFIDENCE_COLORS: Record<string, string> = {
  none: "text-zinc-600",
  low: "text-amber-600",
  medium: "text-blue-500",
  high: "text-emerald-500",
};

const GAMES_OPTIONS = [12, 15, 18] as const;
const TOTAL_GAMES_PER_DAY = 24;

export function CatchUpPanel({ winStats, current }: Props) {
  const [gamesPerDay, setGamesPerDay] = useState<12 | 15 | 18>(15);

  const {
    roundsRemaining, daysRemaining, pointsNeededToTieSushi,
    monkAvgPPR, sushiAvgPPR, extraPPRNeededVsSushi,
    projectedMonk, projectedSushi, projectedPathiri,
    confidence, dataPoints,
  } = winStats;

  const participationRate = gamesPerDay / TOTAL_GAMES_PER_DAY;

  // Per-game stats adjusted for participation rate
  const perGamePPR = monkAvgPPR !== null ? monkAvgPPR / participationRate : null;
  const perGameSushiPPR = sushiAvgPPR !== null ? sushiAvgPPR / participationRate : null;

  // Effective PPR (across ALL rounds) monk needs to close the gap by end date
  // Derived from: monk_current + effective_ppr * N = sushi_current + sushi_ppr * N
  const effectivePPRToTie =
    sushiAvgPPR !== null && roundsRemaining > 0
      ? sushiAvgPPR + pointsNeededToTieSushi / roundsRemaining
      : null;

  // Per game played at the chosen participation rate
  const perGameToTie =
    effectivePPRToTie !== null ? effectivePPRToTie / participationRate : null;

  // Just to stop falling further behind (match sushi's pace, ignoring gap)
  const perGameToMatchPace =
    sushiAvgPPR !== null ? sushiAvgPPR / participationRate : null;

  // Verdict
  const verdict: { label: string; color: string } | null =
    perGamePPR !== null && perGameToTie !== null
      ? perGamePPR >= perGameToTie
        ? { label: "on track", color: "text-emerald-400" }
        : perGamePPR >= (perGameToTie - 0.5)
        ? { label: "very close", color: "text-blue-400" }
        : perGamePPR >= (perGameToTie - 1.5)
        ? { label: "possible", color: "text-amber-400" }
        : { label: "difficult", color: "text-red-400" }
      : null;

  const pprToTie = roundsRemaining > 0 ? pointsNeededToTieSushi / roundsRemaining : 0;
  const isOnTrack = extraPPRNeededVsSushi !== null && monkAvgPPR !== null && extraPPRNeededVsSushi <= 0;

  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-6 space-y-6">
      {/* Header */}
      <div className="flex items-baseline justify-between">
        <h2 className="text-xs font-semibold tracking-widest text-zinc-500 uppercase">Analysis</h2>
        <span className="text-xs text-zinc-600 font-mono">{dataPoints} data pts</span>
      </div>

      {/* Gap banner */}
      <div className={`rounded-lg px-4 py-3 border text-sm font-medium ${
        pointsNeededToTieSushi > 0
          ? "bg-amber-950/30 border-amber-900/50 text-amber-400"
          : "bg-emerald-950/30 border-emerald-900/50 text-emerald-400"
      }`}>
        {pointsNeededToTieSushi > 0
          ? `${pointsNeededToTieSushi} pts behind sushi · need +${pprToTie.toFixed(2)} effective pts/round extra`
          : `${Math.abs(pointsNeededToTieSushi)} pts ahead of sushi`}
      </div>

      {/* Raw PPR stats */}
      <div className="space-y-3">
        <StatRow label="Rounds remaining" value={`${roundsRemaining}`} sub={`~${daysRemaining} days`} />
        {monkAvgPPR !== null && (
          <StatRow label="Monk effective pts/round" value={monkAvgPPR.toFixed(2)} valueColor="text-emerald-400" sub="all rounds incl. skipped" />
        )}
        {sushiAvgPPR !== null && (
          <StatRow label="Sushi effective pts/round" value={sushiAvgPPR.toFixed(2)} />
        )}
        {extraPPRNeededVsSushi !== null && monkAvgPPR !== null && (
          <StatRow
            label="Extra pts/round needed"
            value={isOnTrack ? "on track" : `+${extraPPRNeededVsSushi.toFixed(2)}`}
            valueColor={isOnTrack ? "text-emerald-400" : "text-red-400"}
          />
        )}
      </div>

      {/* Per-game callout */}
      {monkAvgPPR !== null && sushiAvgPPR !== null && (
        <>
          <div className="border-t border-zinc-800" />
          <div className="space-y-4">
            {/* Games per day selector */}
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold tracking-widest text-zinc-500 uppercase">Per-game targets</span>
              <div className="flex items-center gap-1 bg-zinc-800/60 rounded-lg p-1">
                {GAMES_OPTIONS.map((n) => (
                  <button
                    key={n}
                    onClick={() => setGamesPerDay(n as 12 | 15 | 18)}
                    className={`text-xs font-mono px-2.5 py-1 rounded-md transition-colors ${
                      gamesPerDay === n
                        ? "bg-zinc-600 text-zinc-100"
                        : "text-zinc-500 hover:text-zinc-300"
                    }`}
                  >
                    {n}/day
                  </button>
                ))}
              </div>
            </div>

            {/* Per-game stat rows */}
            <div className="space-y-2.5">
              {perGamePPR !== null && (
                <StatRow
                  label="Your pts per game played"
                  value={perGamePPR.toFixed(2)}
                  valueColor="text-emerald-400"
                />
              )}
              {perGameSushiPPR !== null && (
                <StatRow
                  label="Sushi pts per game"
                  value={perGameSushiPPR.toFixed(2)}
                />
              )}
              {perGameToMatchPace !== null && (
                <StatRow
                  label="Need per game to stop gap growing"
                  value={perGameToMatchPace.toFixed(2)}
                  valueColor="text-zinc-300"
                />
              )}
              {perGameToTie !== null && (
                <StatRow
                  label="Need per game to tie by May 31"
                  value={perGameToTie.toFixed(2)}
                  valueColor={perGamePPR !== null && perGamePPR >= perGameToTie ? "text-emerald-400" : "text-amber-400"}
                />
              )}
            </div>

            {/* Verdict callout */}
            {verdict && perGameToTie !== null && perGamePPR !== null && (
              <div className={`rounded-lg border px-4 py-3 text-sm space-y-1 ${
                verdict.label === "on track"
                  ? "bg-emerald-950/30 border-emerald-900/50"
                  : verdict.label === "very close"
                  ? "bg-blue-950/30 border-blue-900/50"
                  : verdict.label === "possible"
                  ? "bg-amber-950/30 border-amber-900/50"
                  : "bg-red-950/30 border-red-900/50"
              }`}>
                <div className="flex items-center justify-between">
                  <span className="text-zinc-400 font-medium">
                    Playing {gamesPerDay}/24 games ({Math.round(participationRate * 100)}%)
                  </span>
                  <span className={`font-semibold font-mono text-xs uppercase tracking-wide ${verdict.color}`}>
                    {verdict.label}
                  </span>
                </div>
                <p className="text-zinc-500 text-xs leading-relaxed">
                  {verdict.label === "on track"
                    ? `At your current ${perGamePPR.toFixed(1)} pts/game you're projected to catch sushi.`
                    : `You're averaging ${perGamePPR.toFixed(1)} pts/game, but need ${perGameToTie.toFixed(1)} to catch sushi — a gap of +${(perGameToTie - perGamePPR).toFixed(1)} pts/game. Playing more games per day reduces this target.`}
                </p>
              </div>
            )}
          </div>
        </>
      )}

      {/* Projections */}
      {projectedMonk !== null && (
        <>
          <div className="border-t border-zinc-800" />
          <div>
            <div className="flex items-baseline justify-between mb-3">
              <span className="text-xs font-semibold tracking-widest text-zinc-500 uppercase">Projected finals</span>
              {CONFIDENCE_LABELS[confidence] && (
                <span className={`text-xs font-mono ${CONFIDENCE_COLORS[confidence]}`}>
                  {CONFIDENCE_LABELS[confidence]}
                </span>
              )}
            </div>
            <div className="space-y-2">
              <ProjectionRow name="monk" current={current.monk} projected={projectedMonk} isMe />
              <ProjectionRow name="sushi" current={current.sushi} projected={projectedSushi!} />
              <ProjectionRow name="pathiri" current={current.pathiri} projected={projectedPathiri!} />
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function StatRow({
  label, value, sub, valueColor = "text-zinc-200",
}: {
  label: string; value: string; sub?: string; valueColor?: string;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="text-sm text-zinc-500">{label}</span>
      <div className="text-right shrink-0">
        <span className={`text-sm font-mono font-medium ${valueColor}`}>{value}</span>
        {sub && <span className="text-xs text-zinc-700 ml-2">{sub}</span>}
      </div>
    </div>
  );
}

function ProjectionRow({
  name, current, projected, isMe,
}: {
  name: string; current: number; projected: number; isMe?: boolean;
}) {
  const gain = projected - current;
  return (
    <div className="flex items-center justify-between">
      <span className={`text-sm capitalize ${isMe ? "text-emerald-400 font-medium" : "text-zinc-500"}`}>
        {name}
      </span>
      <div className="flex items-baseline gap-2">
        <span className={`text-sm font-mono font-semibold ${isMe ? "text-emerald-300" : "text-zinc-300"}`}>
          {projected.toLocaleString()}
        </span>
        <span className="text-xs font-mono text-zinc-600">+{gain.toLocaleString()}</span>
      </div>
    </div>
  );
}
