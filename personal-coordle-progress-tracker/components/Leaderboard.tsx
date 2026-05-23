"use client";

interface StatsData {
  current: { monk: number; sushi: number; pathiri: number };
  dailyDeltas: { monk: number | null; sushi: number | null; pathiri: number | null };
  winStats: { roundsRemaining: number; daysRemaining: number; pointsNeededToTieSushi: number };
  lastUpdated: string | null;
}

interface Props {
  data: StatsData;
}

const PLAYER_COLORS = {
  monk: "bg-emerald-900/40 border-emerald-700",
  sushi: "bg-gray-800/60 border-gray-700",
  pathiri: "bg-gray-800/60 border-gray-700",
};

const RANK_BADGES = ["1st", "2nd", "3rd"];

export function Leaderboard({ data }: Props) {
  const { current, dailyDeltas, winStats, lastUpdated } = data;

  const standings = [
    { name: "monk", score: current.monk, delta: dailyDeltas.monk, isMe: true },
    { name: "sushi", score: current.sushi, delta: dailyDeltas.sushi, isMe: false },
    { name: "pathiri", score: current.pathiri, delta: dailyDeltas.pathiri, isMe: false },
  ].sort((a, b) => b.score - a.score);

  const monkRank = standings.findIndex((p) => p.name === "monk") + 1;
  const gap = winStats.pointsNeededToTieSushi;

  return (
    <div className="space-y-4 p-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-white">Leaderboard</h2>
        <div className="text-right">
          <div className="text-xs text-gray-400">{winStats.daysRemaining}d · {winStats.roundsRemaining} rounds left</div>
          {lastUpdated && (
            <div className="text-xs text-gray-600">
              Updated {formatRelativeTime(lastUpdated)}
            </div>
          )}
        </div>
      </div>

      <div className="space-y-2">
        {standings.map((player, idx) => (
          <div
            key={player.name}
            className={`rounded-xl border p-4 flex items-center justify-between ${PLAYER_COLORS[player.name as keyof typeof PLAYER_COLORS]}`}
          >
            <div className="flex items-center gap-3">
              <span className="text-xs font-bold text-gray-400 w-6">{RANK_BADGES[idx]}</span>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-white capitalize">{player.name}</span>
                  {player.isMe && (
                    <span className="text-xs bg-emerald-700 text-emerald-200 px-1.5 py-0.5 rounded">you</span>
                  )}
                </div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-lg font-bold text-white font-mono">{player.score.toLocaleString()}</div>
              {player.delta !== null && (
                <div className={`text-xs font-mono ${player.delta >= 0 ? "text-emerald-400" : "text-red-400"}`}>
                  {player.delta >= 0 ? "+" : ""}{player.delta} today
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {gap !== 0 && (
        <div className="bg-gray-800/40 border border-gray-700 rounded-xl p-3 text-sm text-center">
          {gap > 0 ? (
            <span className="text-amber-400">
              monk trails sushi by <span className="font-bold">{gap} pts</span>
            </span>
          ) : (
            <span className="text-emerald-400">
              monk leads sushi by <span className="font-bold">{Math.abs(gap)} pts</span>
            </span>
          )}
        </div>
      )}
    </div>
  );
}

function formatRelativeTime(isoString: string): string {
  const diff = Date.now() - new Date(isoString).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}
