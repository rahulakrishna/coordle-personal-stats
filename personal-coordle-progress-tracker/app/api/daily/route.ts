import { NextResponse } from "next/server";
import { getAllEntries, ScoreEntry } from "@/lib/db";

export interface DayRecord {
  date: string;
  entryCount: number;
  entries: ScoreEntry[];
  monk: { score: number; gain: number | null };
  sushi: { score: number; gain: number | null };
  pathiri: { score: number; gain: number | null };
  dayWinner: "monk" | "sushi" | "pathiri" | null;
}

export async function GET() {
  const entries = await getAllEntries();

  const byDate = new Map<string, ScoreEntry[]>();
  for (const entry of entries) {
    const date = entry.recorded_at.slice(0, 10);
    if (!byDate.has(date)) byDate.set(date, []);
    byDate.get(date)!.push(entry);
  }

  const dates = Array.from(byDate.keys()).sort();

  const days: DayRecord[] = dates.map((date, idx) => {
    const dayEntries = byDate.get(date)!;
    const last = dayEntries[dayEntries.length - 1];
    const prevLast = idx > 0 ? byDate.get(dates[idx - 1])!.at(-1)! : null;

    const monkGain = prevLast ? last.monk_score - prevLast.monk_score : null;
    const sushiGain = prevLast ? last.sushi_score - prevLast.sushi_score : null;
    const pathiriGain = prevLast ? last.pathiri_score - prevLast.pathiri_score : null;

    let dayWinner: DayRecord["dayWinner"] = null;
    if (monkGain !== null && sushiGain !== null && pathiriGain !== null) {
      const max = Math.max(monkGain, sushiGain, pathiriGain);
      if (max > 0) {
        if (monkGain === max) dayWinner = "monk";
        else if (sushiGain === max) dayWinner = "sushi";
        else dayWinner = "pathiri";
      }
    }

    return {
      date,
      entryCount: dayEntries.length,
      entries: dayEntries,
      monk: { score: last.monk_score, gain: monkGain },
      sushi: { score: last.sushi_score, gain: sushiGain },
      pathiri: { score: last.pathiri_score, gain: pathiriGain },
      dayWinner,
    };
  });

  return NextResponse.json({ days: days.reverse() });
}
