"use client";

interface Props {
  current: { monk: number; sushi: number; pathiri: number };
  dailyDeltas: { monk: number | null; sushi: number | null; pathiri: number | null };
  lastUpdated: string | null;
}

export function Standings({ current, dailyDeltas, lastUpdated }: Props) {
  const players = [
    { name: "monk", score: current.monk, delta: dailyDeltas.monk, isMe: true },
    { name: "sushi", score: current.sushi, delta: dailyDeltas.sushi, isMe: false },
    { name: "pathiri", score: current.pathiri, delta: dailyDeltas.pathiri, isMe: false },
  ].sort((a, b) => b.score - a.score);

  const maxScore = players[0].score;
  const minScore = Math.min(...players.map((p) => p.score));
  const range = maxScore - minScore || 1;

  return (
    <section>
      <div className="flex items-baseline justify-between mb-4">
        <h2 className="text-xs font-semibold tracking-widest text-zinc-500 uppercase">Standings</h2>
        {lastUpdated && (
          <span className="text-xs text-zinc-600 font-mono">{formatRelativeTime(lastUpdated)}</span>
        )}
      </div>

      <div className="grid grid-cols-3 gap-4">
        {players.map((player, idx) => {
          const barWidth = range === 0 ? 100 : 30 + ((player.score - minScore) / range) * 70;
          const isLeader = idx === 0;
          const rank = idx + 1;

          return (
            <div
              key={player.name}
              className={`relative rounded-xl border p-6 overflow-hidden transition-all ${
                player.isMe
                  ? "border-emerald-800/60 bg-emerald-950/20"
                  : "border-zinc-800 bg-zinc-900/40"
              }`}
            >
              {/* Rank */}
              <div className="flex items-center justify-between mb-5">
                <span className={`text-xs font-mono font-bold tracking-wider ${
                  isLeader ? "text-amber-400" : "text-zinc-600"
                }`}>
                  #{rank}
                </span>
                {player.isMe && (
                  <span className="text-[10px] font-semibold tracking-widest text-emerald-500 uppercase bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-800/50">
                    you
                  </span>
                )}
                {isLeader && !player.isMe && (
                  <span className="text-[10px] font-semibold tracking-widest text-amber-500 uppercase bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-800/50">
                    leader
                  </span>
                )}
              </div>

              {/* Name */}
              <div className={`text-lg font-semibold capitalize mb-3 ${
                player.isMe ? "text-emerald-300" : "text-zinc-300"
              }`}>
                {player.name}
              </div>

              {/* Score */}
              <div className={`text-4xl font-mono font-bold tracking-tight mb-3 ${
                player.isMe ? "text-emerald-50" : "text-zinc-100"
              }`}>
                {player.score.toLocaleString()}
              </div>

              {/* Delta */}
              <div className="h-5">
                {player.delta !== null ? (
                  <span className={`text-sm font-mono ${
                    player.delta > 0 ? "text-emerald-400" : player.delta < 0 ? "text-red-400" : "text-zinc-600"
                  }`}>
                    {player.delta > 0 ? "+" : ""}{player.delta} today
                  </span>
                ) : (
                  <span className="text-sm text-zinc-700">— no data today</span>
                )}
              </div>

              {/* Score bar */}
              <div className="mt-5 h-0.5 bg-zinc-800 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-700 ${
                    player.isMe ? "bg-emerald-500" : isLeader ? "bg-amber-500" : "bg-zinc-600"
                  }`}
                  style={{ width: `${barWidth}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </section>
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
