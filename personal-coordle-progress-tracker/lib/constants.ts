export const COMPETITION_END_DATE = new Date("2026-05-31T23:59:59-05:00");
export const ROUND_INTERVAL_MS = 60 * 60 * 1000; // 1 hour in ms

export const PLAYERS = ["monk", "sushi", "pathiri"] as const;
export type Player = (typeof PLAYERS)[number];
export const MONK_PLAYER: Player = "monk";

export function getRoundsRemaining(): number {
  const now = new Date();
  const msRemaining = COMPETITION_END_DATE.getTime() - now.getTime();
  return Math.max(0, Math.floor(msRemaining / ROUND_INTERVAL_MS));
}

export function getDaysRemaining(): number {
  const now = new Date();
  const msRemaining = COMPETITION_END_DATE.getTime() - now.getTime();
  return Math.max(0, Math.ceil(msRemaining / (1000 * 60 * 60 * 24)));
}
