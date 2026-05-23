import { ScoreEntry } from "./db";
import { ROUND_INTERVAL_MS } from "./constants";

interface SimResult {
  monkWinPct: number;
  sushiWinPct: number;
  pathiriWinPct: number;
  tieOrOtherPct: number;
  iterations: number;
}

function computeDeltas(entries: ScoreEntry[], field: "monk_score" | "sushi_score" | "pathiri_score"): number[] {
  const deltas: number[] = [];
  for (let i = 1; i < entries.length; i++) {
    const msElapsed = new Date(entries[i].recorded_at).getTime() - new Date(entries[i - 1].recorded_at).getTime();
    const roundsElapsed = Math.max(1, Math.round(msElapsed / ROUND_INTERVAL_MS));
    const delta = (entries[i][field] - entries[i - 1][field]) / roundsElapsed;
    deltas.push(delta);
  }
  return deltas;
}

function mean(arr: number[]): number {
  return arr.reduce((a, b) => a + b, 0) / arr.length;
}

function stdDev(arr: number[], avg: number): number {
  const variance = arr.reduce((sum, v) => sum + Math.pow(v - avg, 2), 0) / arr.length;
  return Math.sqrt(variance);
}

function sampleNormal(mu: number, sigma: number): number {
  // Box-Muller transform
  const u1 = Math.random();
  const u2 = Math.random();
  const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
  return Math.max(0, mu + sigma * z); // scores can't decrease
}

export function simulateWinProbability(
  entries: ScoreEntry[],
  currentMonk: number,
  currentSushi: number,
  currentPathiri: number,
  roundsRemaining: number,
  iterations = 500
): SimResult {
  if (entries.length < 2) {
    return { monkWinPct: 0, sushiWinPct: 0, pathiriWinPct: 0, tieOrOtherPct: 100, iterations: 0 };
  }

  const monkDeltas = computeDeltas(entries, "monk_score");
  const sushiDeltas = computeDeltas(entries, "sushi_score");
  const pathiriDeltas = computeDeltas(entries, "pathiri_score");

  const monkMean = mean(monkDeltas);
  const sushiMean = mean(sushiDeltas);
  const pathiriMean = mean(pathiriDeltas);

  const monkStd = Math.max(0.1, stdDev(monkDeltas, monkMean));
  const sushiStd = Math.max(0.1, stdDev(sushiDeltas, sushiMean));
  const pathiriStd = Math.max(0.1, stdDev(pathiriDeltas, pathiriMean));

  let monkWins = 0;
  let sushiWins = 0;
  let pathiriWins = 0;

  for (let i = 0; i < iterations; i++) {
    let monkFinal = currentMonk;
    let sushiFinal = currentSushi;
    let pathiriFinal = currentPathiri;

    for (let r = 0; r < roundsRemaining; r++) {
      monkFinal += sampleNormal(monkMean, monkStd);
      sushiFinal += sampleNormal(sushiMean, sushiStd);
      pathiriFinal += sampleNormal(pathiriMean, pathiriStd);
    }

    if (monkFinal > sushiFinal && monkFinal > pathiriFinal) monkWins++;
    else if (sushiFinal >= monkFinal && sushiFinal >= pathiriFinal) sushiWins++;
    else pathiriWins++;
  }

  return {
    monkWinPct: Math.round((monkWins / iterations) * 100),
    sushiWinPct: Math.round((sushiWins / iterations) * 100),
    pathiriWinPct: Math.round((pathiriWins / iterations) * 100),
    tieOrOtherPct: Math.round(((iterations - monkWins - sushiWins - pathiriWins) / iterations) * 100),
    iterations,
  };
}
