"use client";

import { useState } from "react";

interface LatestScores {
  monk: number;
  sushi: number;
  pathiri: number;
}

interface Props {
  latest: LatestScores | null;
  onSaved: () => void;
}

export function ScoreForm({ latest, onSaved }: Props) {
  const [monk, setMonk] = useState(latest?.monk.toString() ?? "");
  const [sushi, setSushi] = useState(latest?.sushi.toString() ?? "");
  const [pathiri, setPathiri] = useState(latest?.pathiri.toString() ?? "");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const monkNum = parseInt(monk);
    const sushiNum = parseInt(sushi);
    const pathiriNum = parseInt(pathiri);

    if (isNaN(monkNum) || isNaN(sushiNum) || isNaN(pathiriNum)) {
      setError("All scores must be valid numbers.");
      return;
    }

    if (latest) {
      if (monkNum < latest.monk || sushiNum < latest.sushi || pathiriNum < latest.pathiri) {
        setError(`Scores can't decrease — prev: monk ${latest.monk}, sushi ${latest.sushi}, pathiri ${latest.pathiri}`);
        return;
      }
    }

    setSaving(true);
    try {
      const res = await fetch("/api/scores", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ monk_score: monkNum, sushi_score: sushiNum, pathiri_score: pathiriNum, note }),
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error ?? "Failed to save");
      } else {
        onSaved();
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
      <div className="grid grid-cols-3 gap-3">
        <ScoreInput label="monk" sub="you" value={monk} onChange={setMonk} prev={latest?.monk} highlight />
        <ScoreInput label="sushi" value={sushi} onChange={setSushi} prev={latest?.sushi} />
        <ScoreInput label="pathiri" value={pathiri} onChange={setPathiri} prev={latest?.pathiri} />
      </div>

      <div>
        <input
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Note (optional)"
          className="w-full bg-zinc-800/60 border border-zinc-700/60 rounded-lg px-3 py-2 text-zinc-300 placeholder-zinc-600 focus:outline-none focus:border-zinc-500 text-sm transition-colors"
        />
      </div>

      {error && (
        <div className="bg-red-950/40 border border-red-900/50 text-red-400 rounded-lg px-3 py-2 text-xs">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={saving}
        className="w-full bg-zinc-100 hover:bg-white disabled:opacity-40 text-zinc-900 text-sm font-semibold py-2.5 rounded-lg transition-colors"
      >
        {saving ? "Saving..." : "Save scores"}
      </button>
    </form>
  );
}

function ScoreInput({
  label, sub, value, onChange, prev, highlight,
}: {
  label: string;
  sub?: string;
  value: string;
  onChange: (v: string) => void;
  prev?: number;
  highlight?: boolean;
}) {
  const num = parseInt(value);
  const delta = prev !== undefined && !isNaN(num) && num !== prev ? num - prev : null;

  return (
    <div>
      <label className="block mb-1.5">
        <span className={`text-xs font-semibold uppercase tracking-wider ${
          highlight ? "text-emerald-500" : "text-zinc-500"
        }`}>
          {label}
        </span>
        {sub && <span className="text-xs text-zinc-700 ml-1">({sub})</span>}
        {delta !== null && (
          <span className={`ml-2 text-xs font-mono ${delta > 0 ? "text-emerald-400" : "text-red-400"}`}>
            {delta > 0 ? "+" : ""}{delta}
          </span>
        )}
      </label>
      <input
        type="text"
        inputMode="numeric"
        pattern="[0-9]*"
        value={value}
        onChange={(e) => onChange(e.target.value.replace(/\D/g, ""))}
        placeholder={prev?.toString() ?? "0"}
        className={`w-full bg-zinc-800/60 border rounded-lg px-3 py-2.5 text-zinc-100 text-base font-mono placeholder-zinc-700 focus:outline-none transition-colors ${
          highlight
            ? "border-emerald-800/60 focus:border-emerald-600"
            : "border-zinc-700/60 focus:border-zinc-500"
        }`}
      />
    </div>
  );
}
