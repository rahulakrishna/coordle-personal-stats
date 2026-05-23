import { ScoreEntry } from "./db";
import { COMPETITION_END_DATE, getRoundsRemaining, ROUND_INTERVAL_MS } from "./constants";

export interface PlayerScores {
  monk: number;
  sushi: number;
  pathiri: number;
}

export interface DailyDelta {
  monk: number | null;
  sushi: number | null;
  pathiri: number | null;
}

export interface PlayerPPR {
  monk: number | null;
  sushi: number | null;
  pathiri: number | null;
}

export interface WinStats {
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

export function computeDailyDeltas(entries: ScoreEntry[]): DailyDelta {
  if (entries.length === 0) return { monk: null, sushi: null, pathiri: null };

  const todayStr = new Date().toISOString().slice(0, 10);
  const todayEntries = entries.filter((e) => e.recorded_at.startsWith(todayStr));

  if (todayEntries.length === 0) return { monk: null, sushi: null, pathiri: null };

  const latest = todayEntries[todayEntries.length - 1];
  const first = todayEntries[0];

  // If only one entry today, diff against the last entry from a previous day
  const previousEntries = entries.filter((e) => !e.recorded_at.startsWith(todayStr));
  const baseline = previousEntries.length > 0 ? previousEntries[previousEntries.length - 1] : first;

  if (baseline === first && todayEntries.length === 1) {
    return { monk: null, sushi: null, pathiri: null };
  }

  return {
    monk: latest.monk_score - baseline.monk_score,
    sushi: latest.sushi_score - baseline.sushi_score,
    pathiri: latest.pathiri_score - baseline.pathiri_score,
  };
}

// Returns average points gained per actual round elapsed (estimated from wall-clock time)
export function computeAveragePPR(entries: ScoreEntry[]): PlayerPPR {
  if (entries.length < 2) return { monk: null, sushi: null, pathiri: null };

  let totalRounds = 0;
  let monkTotal = 0;
  let sushiTotal = 0;
  let pathiriTotal = 0;

  for (let i = 1; i < entries.length; i++) {
    const prev = entries[i - 1];
    const curr = entries[i];
    const msElapsed = new Date(curr.recorded_at).getTime() - new Date(prev.recorded_at).getTime();
    const roundsElapsed = Math.max(1, Math.round(msElapsed / ROUND_INTERVAL_MS));

    const monkDelta = curr.monk_score - prev.monk_score;
    const sushiDelta = curr.sushi_score - prev.sushi_score;
    const pathiriDelta = curr.pathiri_score - prev.pathiri_score;

    totalRounds += roundsElapsed;
    monkTotal += monkDelta;
    sushiTotal += sushiDelta;
    pathiriTotal += pathiriDelta;
  }

  if (totalRounds === 0) return { monk: null, sushi: null, pathiri: null };

  return {
    monk: monkTotal / totalRounds,
    sushi: sushiTotal / totalRounds,
    pathiri: pathiriTotal / totalRounds,
  };
}

export function computeWinStats(entries: ScoreEntry[], current: PlayerScores): WinStats {
  const roundsRemaining = getRoundsRemaining();
  const now = new Date();
  const msRemaining = COMPETITION_END_DATE.getTime() - now.getTime();
  const daysRemaining = Math.max(0, Math.ceil(msRemaining / (1000 * 60 * 60 * 24)));

  const pointsNeededToTieSushi = current.sushi - current.monk;
  const pointsNeededToTiePathiri = current.pathiri - current.monk;

  const ppr = computeAveragePPR(entries);
  const dataPoints = entries.length;

  let confidence: WinStats["confidence"] = "none";
  if (dataPoints >= 10) confidence = "high";
  else if (dataPoints >= 5) confidence = "medium";
  else if (dataPoints >= 2) confidence = "low";

  let projectedMonk: number | null = null;
  let projectedSushi: number | null = null;
  let projectedPathiri: number | null = null;

  if (ppr.monk !== null && ppr.sushi !== null && ppr.pathiri !== null) {
    projectedMonk = Math.round(current.monk + ppr.monk * roundsRemaining);
    projectedSushi = Math.round(current.sushi + ppr.sushi * roundsRemaining);
    projectedPathiri = Math.round(current.pathiri + ppr.pathiri * roundsRemaining);
  }

  const extraPPRNeededVsSushi =
    ppr.monk !== null && ppr.sushi !== null && roundsRemaining > 0
      ? (current.sushi - current.monk) / roundsRemaining + ppr.sushi - ppr.monk
      : roundsRemaining > 0
      ? (current.sushi - current.monk) / roundsRemaining
      : null;

  return {
    roundsRemaining,
    daysRemaining,
    pointsNeededToTieSushi,
    pointsNeededToTiePathiri,
    monkAvgPPR: ppr.monk,
    sushiAvgPPR: ppr.sushi,
    pathiriAvgPPR: ppr.pathiri,
    extraPPRNeededVsSushi,
    projectedMonk,
    projectedSushi,
    projectedPathiri,
    confidence,
    dataPoints,
  };
}
