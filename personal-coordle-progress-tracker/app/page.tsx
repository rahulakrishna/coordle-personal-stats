"use client";

import { useCallback, useEffect, useState } from "react";
import { Standings } from "@/components/Standings";
import { CatchUpPanel } from "@/components/CatchUpPanel";
import { WinProbPanel } from "@/components/WinProbPanel";
import { ScoreChart } from "@/components/ScoreChart";
import { DailyHistory } from "@/components/DailyHistory";
import { ScoreModal } from "@/components/ScoreModal";

export interface StatsResponse {
  current: { monk: number; sushi: number; pathiri: number };
  dailyDeltas: { monk: number | null; sushi: number | null; pathiri: number | null };
  winStats: {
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
  };
  simulation: { monkWinPct: number; sushiWinPct: number; pathiriWinPct: number; iterations: number } | null;
  entryCount: number;
  lastUpdated: string | null;
}

export default function Home() {
  const [showModal, setShowModal] = useState(false);
  const [stats, setStats] = useState<StatsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);

  const fetchStats = useCallback(async () => {
    try {
      const res = await fetch("/api/stats");
      setStats(await res.json());
    } catch {
      // keep stale data
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchStats(); }, [fetchStats]);

  const handleSaved = useCallback(() => {
    fetchStats();
    setRefreshKey((k) => k + 1);
    setShowModal(false);
  }, [fetchStats]);

  const handleRefresh = useCallback(() => {
    fetchStats();
    setRefreshKey((k) => k + 1);
  }, [fetchStats]);

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="border-b border-zinc-800/60 bg-[#0c0c0f]/80 backdrop-blur-sm sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-8 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="font-mono font-bold tracking-[0.2em] text-zinc-100 text-sm uppercase">Coordle</span>
            <span className="text-zinc-700">·</span>
            <span className="text-zinc-500 text-sm">competition tracker</span>
          </div>
          <div className="flex items-center gap-6">
            {stats?.winStats && (
              <span className="text-sm text-zinc-500 font-mono">
                {stats.winStats.daysRemaining}d&nbsp;&nbsp;{stats.winStats.roundsRemaining} rounds left
              </span>
            )}
            <button
              onClick={handleRefresh}
              className="text-zinc-600 hover:text-zinc-300 transition-colors text-sm"
              title="Refresh"
            >
              ↻
            </button>
            <button
              onClick={() => setShowModal(true)}
              className="bg-zinc-100 hover:bg-white text-zinc-900 text-sm font-semibold px-4 py-1.5 rounded-md transition-colors"
            >
              + Update scores
            </button>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-8 py-10">
        {loading ? (
          <div className="flex items-center justify-center h-96 text-zinc-600 text-sm font-mono">
            loading...
          </div>
        ) : !stats ? (
          <div className="flex items-center justify-center h-96 text-red-500 text-sm">
            failed to load — is the server running?
          </div>
        ) : (
          <div className="space-y-8">
            <Standings
              current={stats.current}
              dailyDeltas={stats.dailyDeltas}
              lastUpdated={stats.lastUpdated}
            />

            <div className="grid grid-cols-2 gap-6">
              <CatchUpPanel winStats={stats.winStats} current={stats.current} />
              <WinProbPanel
                simulation={stats.simulation}
                dataPoints={stats.winStats.dataPoints}
                monkAvgPPR={stats.winStats.monkAvgPPR}
                sushiAvgPPR={stats.winStats.sushiAvgPPR}
                roundsRemaining={stats.winStats.roundsRemaining}
              />
            </div>

            <ScoreChart refreshKey={refreshKey} />

            <DailyHistory refreshKey={refreshKey} />
          </div>
        )}
      </main>

      {showModal && (
        <ScoreModal
          latest={stats && stats.entryCount > 0 ? stats.current : null}
          onSaved={handleSaved}
          onClose={() => setShowModal(false)}
        />
      )}
    </div>
  );
}
