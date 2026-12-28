import React, { useEffect } from 'react';
import { Check, History } from 'lucide-react';
import { HistorySession } from '../types/basket';

interface CompletionOverlayProps {
  session: HistorySession | null;
  onDismiss: () => void;
  onViewHistory: () => void;
}

const CONFETTI_PIECES = [
  { left: '16%', delay: '0ms', color: '#FFF21A', size: 10 },
  { left: '28%', delay: '60ms', color: '#A66BFF', size: 8 },
  { left: '42%', delay: '20ms', color: '#FFF21A', size: 11 },
  { left: '56%', delay: '90ms', color: '#A66BFF', size: 9 },
  { left: '70%', delay: '40ms', color: '#FFF21A', size: 10 },
  { left: '84%', delay: '75ms', color: '#A66BFF', size: 8 },
  { left: '22%', delay: '140ms', color: '#A66BFF', size: 7 },
  { left: '64%', delay: '130ms', color: '#FFF21A', size: 8 },
];

export const CompletionOverlay: React.FC<CompletionOverlayProps> = ({
  session,
  onDismiss,
  onViewHistory,
}) => {
  useEffect(() => {
    if (!session) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onDismiss();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [session, onDismiss]);

  if (!session) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-5 bg-black/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping list completed"
      onClick={onDismiss}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-sm bg-[#242424] border border-[#3A3A3A] rounded-3xl p-7 text-center overflow-hidden animate-pop-in shadow-2xl shadow-black/60"
      >
        <div className="pointer-events-none absolute inset-x-0 bottom-16 h-24" aria-hidden="true">
          {CONFETTI_PIECES.map((piece, idx) => (
            <span
              key={idx}
              className="absolute rounded-sm animate-confetti"
              style={{
                left: piece.left,
                bottom: 0,
                width: piece.size,
                height: piece.size,
                backgroundColor: piece.color,
                animationDelay: piece.delay,
              }}
            />
          ))}
        </div>

        <div className="relative w-18 h-18 rounded-2xl bg-[#FFF21A] text-[#171717] mx-auto mb-5 flex items-center justify-center shadow-lg shadow-[#FFF21A]/20 animate-check-bounce">
          <Check className="w-10 h-10 stroke-[3]" />
        </div>

        <h2 className="relative font-display font-bold text-2xl text-white">
          List completed!
        </h2>
        <p className="relative text-sm text-[#A3A3A3] mt-2 leading-relaxed">
          <strong className="text-white">{session.listName}</strong> has been saved to your shopping history.
        </p>

        <div className="relative mt-4 py-2.5 px-4 rounded-xl bg-[#171717] border border-[#3A3A3A] inline-flex items-center gap-2 text-xs text-[#A3A3A3] tabular-nums">
          <span className="text-[#A66BFF] font-semibold">Completed</span>
          <span aria-hidden="true">·</span>
          <span>
            {session.totalItems}/{session.totalItems} purchased
          </span>
        </div>

        <div className="relative mt-6 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onViewHistory}
            className="w-full h-12 rounded-xl bg-[#A66BFF] text-[#171717] text-sm font-bold flex items-center justify-center gap-2 hover:brightness-105 active:scale-[0.98] transition-transform cursor-pointer"
          >
            <History className="w-4 h-4" />
            <span>View History</span>
          </button>
          <button
            type="button"
            onClick={onDismiss}
            className="w-full h-12 rounded-xl bg-[#FFF21A] text-[#171717] text-sm font-bold hover:brightness-95 active:scale-[0.98] transition-transform cursor-pointer"
          >
            Back to Lists
          </button>
        </div>
      </div>
    </div>
  );
};
