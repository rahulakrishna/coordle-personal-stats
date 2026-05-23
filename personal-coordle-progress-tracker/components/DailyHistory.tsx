"use client";

import { useEffect, useState } from "react";

interface ScoreEntry {
  id: number;
  recorded_at: string;
  monk_score: number;
  sushi_score: number;
  pathiri_score: number;
  note: string | null;
}

interface DayRecord {
  date: string;
  entryCount: number;
  entries: ScoreEntry[];
  monk: { score: number; gain: number | null };
  sushi: { score: number; gain: number | null };
  pathiri: { score: number; gain: number | null };
  dayWinner: "monk" | "sushi" | "pathiri" | null;
}

export function DailyHistory({ refreshKey }: { refreshKey: number }) {
  const [days, setDays] = useState<DayRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  const load = () =>
    fetch("/api/daily")
      .then((r) => r.json())
      .then((data) => setDays(data.days))
      .finally(() => setLoading(false));

  useEffect(() => { load(); }, [refreshKey]);

  if (loading || days.length === 0) return null;

  function toggle(date: string) {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(date)) next.delete(date);
      else next.add(date);
      return next;
    });
  }

  return (
    <section>
      <div className="flex items-baseline justify-between mb-4">
        <h2 className="text-xs font-semibold tracking-widest text-zinc-500 uppercase">Daily history</h2>
        <span className="text-xs text-zinc-700 font-mono">{days.length} days · click to expand</span>
      </div>

      <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 overflow-hidden">
        {/* Header */}
        <div className="grid grid-cols-[1fr_repeat(3,minmax(0,1fr))_64px_24px] gap-4 px-5 py-3 border-b border-zinc-800 bg-zinc-900/60">
          <span className="text-xs font-semibold tracking-widest text-zinc-600 uppercase">Date</span>
          <ColHeader name="monk" isMe />
          <ColHeader name="sushi" />
          <ColHeader name="pathiri" />
          <span className="text-xs font-semibold tracking-widest text-zinc-600 uppercase text-right">Entries</span>
          <span />
        </div>

        <div className="divide-y divide-zinc-800/60">
          {days.map((day) => (
            <DaySection
              key={day.date}
              day={day}
              isExpanded={expanded.has(day.date)}
              onToggle={() => toggle(day.date)}
              onRefresh={load}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

function ColHeader({ name, isMe }: { name: string; isMe?: boolean }) {
  return (
    <span className={`text-xs font-semibold tracking-widest uppercase ${isMe ? "text-emerald-600" : "text-zinc-600"}`}>
      {name}
    </span>
  );
}

function DaySection({
  day, isExpanded, onToggle, onRefresh,
}: {
  day: DayRecord;
  isExpanded: boolean;
  onToggle: () => void;
  onRefresh: () => void;
}) {
  const isToday = day.date === new Date().toISOString().slice(0, 10);
  const label = formatDateLabel(day.date);

  return (
    <div>
      {/* Summary row */}
      <button
        onClick={onToggle}
        className={`w-full grid grid-cols-[1fr_repeat(3,minmax(0,1fr))_64px_24px] gap-4 px-5 py-4 items-center text-left transition-colors hover:bg-zinc-800/20 ${
          isToday ? "bg-zinc-800/30" : ""
        }`}
      >
        <div className="flex items-center gap-2">
          <span className={`text-sm font-medium ${isToday ? "text-zinc-200" : "text-zinc-400"}`}>{label}</span>
          {isToday && (
            <span className="text-[10px] font-semibold tracking-widest text-zinc-500 border border-zinc-700 px-1.5 py-0.5 rounded">
              live
            </span>
          )}
        </div>
        <PlayerCell data={day.monk} isWinner={day.dayWinner === "monk"} isMe />
        <PlayerCell data={day.sushi} isWinner={day.dayWinner === "sushi"} />
        <PlayerCell data={day.pathiri} isWinner={day.dayWinner === "pathiri"} />
        <div className="text-right">
          <span className="text-xs font-mono text-zinc-600">{day.entryCount}</span>
        </div>
        <div className="text-zinc-600 text-xs">{isExpanded ? "▲" : "▼"}</div>
      </button>

      {/* Expanded entries */}
      {isExpanded && (
        <div className="border-t border-zinc-800/60 bg-zinc-950/40">
          {/* Entry header */}
          <div className="grid grid-cols-[140px_repeat(3,minmax(0,1fr))_1fr_80px] gap-3 px-6 py-2 text-[10px] font-semibold tracking-widest text-zinc-700 uppercase border-b border-zinc-800/40">
            <span>Time</span>
            <span>Monk</span>
            <span>Sushi</span>
            <span>Pathiri</span>
            <span>Note</span>
            <span className="text-right">Actions</span>
          </div>
          {day.entries.map((entry) => (
            <EntryRow key={entry.id} entry={entry} onRefresh={onRefresh} />
          ))}
        </div>
      )}
    </div>
  );
}

function EntryRow({ entry, onRefresh }: { entry: ScoreEntry; onRefresh: () => void }) {
  const [editing, setEditing] = useState(false);
  const [monk, setMonk] = useState(entry.monk_score.toString());
  const [sushi, setSushi] = useState(entry.sushi_score.toString());
  const [pathiri, setPathiri] = useState(entry.pathiri_score.toString());
  const [note, setNote] = useState(entry.note ?? "");
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  async function handleSave() {
    setSaving(true);
    await fetch(`/api/scores/${entry.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        monk_score: parseInt(monk),
        sushi_score: parseInt(sushi),
        pathiri_score: parseInt(pathiri),
        note: note || null,
      }),
    });
    setSaving(false);
    setEditing(false);
    onRefresh();
  }

  async function handleDelete() {
    if (!confirmDelete) { setConfirmDelete(true); return; }
    await fetch(`/api/scores/${entry.id}`, { method: "DELETE" });
    onRefresh();
  }

  const time = new Date(entry.recorded_at).toLocaleTimeString("en-US", {
    hour: "numeric", minute: "2-digit", hour12: true,
  });

  if (editing) {
    return (
      <div className="grid grid-cols-[140px_repeat(3,minmax(0,1fr))_1fr_80px] gap-3 px-6 py-2.5 items-center border-b border-zinc-800/30 bg-zinc-900/30">
        <span className="text-xs font-mono text-zinc-500">{time}</span>
        <ScoreInput value={monk} onChange={setMonk} highlight />
        <ScoreInput value={sushi} onChange={setSushi} />
        <ScoreInput value={pathiri} onChange={setPathiri} />
        <input
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="note…"
          className="bg-zinc-800 border border-zinc-700 rounded px-2 py-1 text-xs text-zinc-300 placeholder-zinc-700 focus:outline-none focus:border-zinc-500 w-full"
        />
        <div className="flex items-center gap-2 justify-end">
          <button
            onClick={handleSave}
            disabled={saving}
            className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 disabled:opacity-50"
          >
            {saving ? "…" : "Save"}
          </button>
          <button
            onClick={() => setEditing(false)}
            className="text-xs text-zinc-600 hover:text-zinc-400"
          >
            Cancel
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-[140px_repeat(3,minmax(0,1fr))_1fr_80px] gap-3 px-6 py-2.5 items-center border-b border-zinc-800/30 hover:bg-zinc-800/10 transition-colors group">
      <span className="text-xs font-mono text-zinc-500">{time}</span>
      <span className="text-xs font-mono text-emerald-400">{entry.monk_score.toLocaleString()}</span>
      <span className="text-xs font-mono text-zinc-400">{entry.sushi_score.toLocaleString()}</span>
      <span className="text-xs font-mono text-zinc-400">{entry.pathiri_score.toLocaleString()}</span>
      <span className="text-xs text-zinc-600 truncate">{entry.note ?? "—"}</span>
      <div className="flex items-center gap-3 justify-end opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={() => setEditing(true)}
          className="text-xs text-zinc-500 hover:text-zinc-200 transition-colors"
        >
          Edit
        </button>
        <button
          onClick={handleDelete}
          onBlur={() => setConfirmDelete(false)}
          className={`text-xs transition-colors ${
            confirmDelete ? "text-red-400 font-semibold" : "text-zinc-600 hover:text-red-400"
          }`}
        >
          {confirmDelete ? "Confirm" : "Delete"}
        </button>
      </div>
    </div>
  );
}

function ScoreInput({ value, onChange, highlight }: {
  value: string; onChange: (v: string) => void; highlight?: boolean;
}) {
  return (
    <input
      type="text"
      inputMode="numeric"
      pattern="[0-9]*"
      value={value}
      onChange={(e) => onChange(e.target.value.replace(/\D/g, ""))}
      className={`bg-zinc-800 border rounded px-2 py-1 text-xs font-mono text-zinc-100 focus:outline-none w-full ${
        highlight ? "border-emerald-700 focus:border-emerald-500" : "border-zinc-700 focus:border-zinc-500"
      }`}
    />
  );
}

function PlayerCell({ data, isWinner, isMe }: {
  data: { score: number; gain: number | null };
  isWinner: boolean;
  isMe?: boolean;
}) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className={`text-sm font-mono font-semibold ${isMe ? "text-emerald-300" : "text-zinc-300"}`}>
        {data.score.toLocaleString()}
      </span>
      <div className="flex items-center gap-1">
        {data.gain !== null ? (
          <>
            <span className={`text-xs font-mono ${
              data.gain > 0 ? "text-emerald-500" : data.gain < 0 ? "text-red-500" : "text-zinc-600"
            }`}>
              {data.gain > 0 ? "+" : ""}{data.gain}
            </span>
            {isWinner && data.gain > 0 && (
              <span className="text-[10px] font-bold text-amber-500">↑</span>
            )}
          </>
        ) : (
          <span className="text-xs text-zinc-700">—</span>
        )}
      </div>
    </div>
  );
}

function formatDateLabel(dateStr: string): string {
  const today = new Date().toISOString().slice(0, 10);
  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  if (dateStr === today) return "Today";
  if (dateStr === yesterday) return "Yesterday";
  return new Date(dateStr + "T12:00:00Z").toLocaleDateString("en-US", { month: "short", day: "numeric" });
}
