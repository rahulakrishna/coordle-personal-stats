import { NextResponse } from "next/server";
import { getAllEntries, getLatestEntry } from "@/lib/db";
import { computeDailyDeltas, computeWinStats } from "@/lib/stats";
import { simulateWinProbability } from "@/lib/montecarlo";
import { getRoundsRemaining } from "@/lib/constants";

export async function GET() {
  const entries = await getAllEntries();
  const latest = await getLatestEntry();

  const current = latest
    ? { monk: latest.monk_score, sushi: latest.sushi_score, pathiri: latest.pathiri_score }
    : { monk: 0, sushi: 0, pathiri: 0 };

  const dailyDeltas = computeDailyDeltas(entries);
  const winStats = computeWinStats(entries, current);

  const roundsRemaining = getRoundsRemaining();
  const simulation =
    entries.length >= 3
      ? simulateWinProbability(entries, current.monk, current.sushi, current.pathiri, roundsRemaining)
      : null;

  return NextResponse.json({
    current,
    dailyDeltas,
    winStats,
    simulation,
    entryCount: entries.length,
    lastUpdated: latest?.recorded_at ?? null,
  });
}
