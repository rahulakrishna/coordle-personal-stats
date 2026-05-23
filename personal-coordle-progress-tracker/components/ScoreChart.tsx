"use client";

import { useEffect, useState } from "react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer, Dot,
} from "recharts";

interface Entry {
  id: number;
  recorded_at: string;
  monk_score: number;
  sushi_score: number;
  pathiri_score: number;
}

interface ChartPoint {
  timestamp: number;
  label: string;
  monk: number;
  sushi: number;
  pathiri: number;
}

const PLAYER_COLORS = {
  monk: "#34d399",    // emerald-400
  sushi: "#a1a1aa",   // zinc-400
  pathiri: "#fb923c", // orange-400
};

export function ScoreChart({ refreshKey }: { refreshKey: number }) {
  const [data, setData] = useState<ChartPoint[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/scores")
      .then((r) => r.json())
      .then(({ entries }: { entries: Entry[] }) => {
        setData(
          entries.map((e) => ({
            timestamp: new Date(e.recorded_at).getTime(),
            label: formatLabel(e.recorded_at),
            monk: e.monk_score,
            sushi: e.sushi_score,
            pathiri: e.pathiri_score,
          }))
        );
      })
      .finally(() => setLoading(false));
  }, [refreshKey]);

  if (loading) return null;
  if (data.length < 2) return null;

  const allScores = data.flatMap((d) => [d.monk, d.sushi, d.pathiri]);
  const minScore = Math.min(...allScores);
  const maxScore = Math.max(...allScores);
  const padding = Math.round((maxScore - minScore) * 0.1) || 50;
  const yMin = Math.floor((minScore - padding) / 10) * 10;
  const yMax = Math.ceil((maxScore + padding) / 10) * 10;

  return (
    <section>
      <div className="flex items-baseline justify-between mb-4">
        <h2 className="text-xs font-semibold tracking-widest text-zinc-500 uppercase">Score history</h2>
        <span className="text-xs text-zinc-700 font-mono">{data.length} entries</span>
      </div>

      <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-6">
        <ResponsiveContainer width="100%" height={280}>
          <LineChart data={data} margin={{ top: 4, right: 8, bottom: 4, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
            <XAxis
              dataKey="label"
              tick={{ fill: "#52525b", fontSize: 11, fontFamily: "var(--font-geist-mono)" }}
              axisLine={false}
              tickLine={false}
              interval="preserveStartEnd"
            />
            <YAxis
              domain={[yMin, yMax]}
              tick={{ fill: "#52525b", fontSize: 11, fontFamily: "var(--font-geist-mono)" }}
              axisLine={false}
              tickLine={false}
              width={48}
              tickFormatter={(v) => v.toLocaleString()}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend
              formatter={(value) => (
                <span style={{ color: "#a1a1aa", fontSize: 12, fontFamily: "var(--font-geist-sans)" }}>
                  {value}
                </span>
              )}
            />
            {(["monk", "sushi", "pathiri"] as const).map((player) => (
              <Line
                key={player}
                type="monotone"
                dataKey={player}
                stroke={PLAYER_COLORS[player]}
                strokeWidth={player === "monk" ? 2.5 : 1.5}
                dot={<CustomDot player={player} />}
                activeDot={{ r: 5, strokeWidth: 0 }}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}

function CustomTooltip({ active, payload, label }: {
  active?: boolean;
  payload?: { name: string; value: number; color: string }[];
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2.5 shadow-xl text-xs">
      <p className="text-zinc-500 font-mono mb-2">{label}</p>
      {[...payload].sort((a, b) => b.value - a.value).map((entry) => (
        <div key={entry.name} className="flex items-center justify-between gap-4 mb-1">
          <span className="capitalize" style={{ color: entry.color }}>{entry.name}</span>
          <span className="font-mono font-semibold text-zinc-200">{entry.value.toLocaleString()}</span>
        </div>
      ))}
    </div>
  );
}

function CustomDot({ cx, cy, player }: { cx?: number; cy?: number; player: string }) {
  if (cx === undefined || cy === undefined) return null;
  return (
    <circle
      cx={cx} cy={cy} r={3}
      fill={PLAYER_COLORS[player as keyof typeof PLAYER_COLORS]}
      strokeWidth={0}
    />
  );
}

function formatLabel(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" }) +
    " " + d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true });
}
