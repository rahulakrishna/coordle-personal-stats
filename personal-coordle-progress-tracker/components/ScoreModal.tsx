"use client";

import { useEffect } from "react";
import { ScoreForm } from "./ScoreForm";

interface Props {
  latest: { monk: number; sushi: number; pathiri: number } | null;
  onSaved: () => void;
  onClose: () => void;
}

export function ScoreModal({ latest, onSaved, onClose }: Props) {
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />

      {/* Dialog */}
      <div className="relative z-10 w-full max-w-md mx-4 bg-zinc-900 border border-zinc-700/60 rounded-2xl shadow-2xl">
        <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-zinc-800">
          <h2 className="text-sm font-semibold text-zinc-200 tracking-wide">Update scores</h2>
          <button
            onClick={onClose}
            className="text-zinc-600 hover:text-zinc-300 transition-colors text-lg leading-none"
          >
            ×
          </button>
        </div>
        <ScoreForm latest={latest} onSaved={onSaved} />
      </div>
    </div>
  );
}
