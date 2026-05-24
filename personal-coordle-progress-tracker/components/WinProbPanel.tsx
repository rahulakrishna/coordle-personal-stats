"use client";

interface SimResult {
  monkWinPct: number;
  sushiWinPct: number;
  pathiriWinPct: number;
  iterations: number;
}

interface Props {
  simulation: SimResult | null;
  dataPoints: number;
  monkAvgPPR: number | null;
  sushiAvgPPR: number | null;
  roundsRemaining: number;
}

const BARS = [
  { key: "monk" as const, label: "monk", sub: "you", barColor: "bg-emerald-500" },
  { key: "sushi" as const, label: "sushi", sub: null, barColor: "bg-zinc-500" },
  { key: "pathiri" as const, label: "pathiri", sub: null, barColor: "bg-zinc-600" },
];

function buildExplanation(
  simulation: SimResult,
  monkAvgPPR: number | null,
  sushiAvgPPR: number | null,
  roundsRemaining: number
): { title: string; body: React.ReactNode } {
  const { monkWinPct, sushiWinPct, pathiriWinPct } = simulation;
  const leader = monkWinPct >= sushiWinPct && monkWinPct >= pathiriWinPct ? "monk"
    : sushiWinPct >= pathiriWinPct ? "sushi" : "pathiri";
  const pprGap = monkAvgPPR !== null && sushiAvgPPR !== null ? sushiAvgPPR - monkAvgPPR : null;

  if (leader === "monk") {
    return {
      title: `Why is monk at ${monkWinPct}%?`,
      body: pprGap !== null && pprGap < 0 ? (
        <>
          Monk is gaining <span className="text-zinc-300 font-mono">{Math.abs(pprGap).toFixed(2)}</span> more
          pts/round than sushi. Over <span className="text-zinc-300 font-mono">{roundsRemaining}</span> rounds
          that lead compounds, giving monk a strong projected finish.
        </>
      ) : (
        <>
          Based on current trajectory, monk is projected to outscore both opponents across the
          remaining <span className="text-zinc-300 font-mono">{roundsRemaining}</span> rounds.
        </>
      ),
    };
  }

  if (pprGap !== null && pprGap > 0.5) {
    return {
      title: `Why is monk at ${monkWinPct}%?`,
      body: (
        <>
          Sushi is gaining <span className="text-zinc-300 font-mono">{pprGap.toFixed(2)}</span> more pts/round
          than monk historically. Over <span className="text-zinc-300 font-mono">{roundsRemaining}</span> rounds
          this compounds into a gap that variance struggles to bridge — hence the lower odds. To improve,
          monk needs to play more games per day or score higher per game.
        </>
      ),
    };
  }

  return {
    title: `Why is monk at ${monkWinPct}%?`,
    body: (
      <>
        The race is close. With <span className="text-zinc-300 font-mono">{roundsRemaining}</span> rounds
        left, small swings in daily performance can shift the outcome significantly in either direction.
      </>
    ),
  };
}

export function WinProbPanel({ simulation, dataPoints, monkAvgPPR, sushiAvgPPR, roundsRemaining }: Props) {
  const explanation = simulation
    ? buildExplanation(simulation, monkAvgPPR, sushiAvgPPR, roundsRemaining)
    : null;

  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-6 flex flex-col">
      <div className="flex items-baseline justify-between mb-6">
        <h2 className="text-xs font-semibold tracking-widest text-zinc-500 uppercase">Win probability</h2>
        <span className="text-xs text-zinc-600 font-mono">{dataPoints} data pts</span>
      </div>

      {simulation ? (
        <>
          <div className="space-y-5 flex-1">
            {BARS.map(({ key, label, sub, barColor }) => {
              const pct = simulation[`${key}WinPct`];
              return (
                <div key={key}>
                  <div className="flex items-baseline justify-between mb-1.5">
                    <div className="flex items-baseline gap-2">
                      <span className="text-sm font-medium capitalize text-zinc-300">{label}</span>
                      {sub && <span className="text-xs text-zinc-600">{sub}</span>}
                    </div>
                    <span className="text-sm font-mono font-bold text-zinc-200">{pct}%</span>
                  </div>
                  <div className="h-2 bg-zinc-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${barColor} rounded-full transition-all duration-700`}
                      style={{ width: `${Math.max(pct, 1)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {explanation && (
            <div className="mt-5 rounded-lg bg-zinc-800/50 border border-zinc-700/40 px-4 py-3 space-y-1.5">
              <p className="text-xs text-zinc-400 font-medium">{explanation.title}</p>
              <p className="text-xs text-zinc-500 leading-relaxed">{explanation.body}</p>
            </div>
          )}

          <div className="mt-4 pt-4 border-t border-zinc-800/60">
            <p className="text-xs text-zinc-700 font-mono">
              Monte Carlo · {simulation.iterations.toLocaleString()} iterations · reflects historical participation
            </p>
          </div>
        </>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center text-center py-8 space-y-2">
          <div className="text-3xl font-mono text-zinc-800">—</div>
          <p className="text-sm text-zinc-600">
            Needs {Math.max(0, 3 - dataPoints)} more {3 - dataPoints === 1 ? "entry" : "entries"} to simulate
          </p>
          <p className="text-xs text-zinc-700">
            Update scores a few times to unlock win probability
          </p>
        </div>
      )}
    </div>
  );
}
