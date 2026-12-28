import React from 'react';

interface ProgressTrackerProps {
  total: number;
  purchased: number;
}

export const ProgressTracker: React.FC<ProgressTrackerProps> = ({ total, purchased }) => {
  const remaining = Math.max(0, total - purchased);
  const percentage = total > 0 ? Math.round((purchased / total) * 100) : 0;

  return (
    <section
      aria-label="Shopping progress"
      className="bg-[#242424] border border-[#3A3A3A] rounded-2xl p-4"
    >
      <div className="flex items-baseline justify-between gap-4">
        <div>
          <h2 className="text-sm font-semibold text-white">Shopping Progress</h2>
          <p className="text-xs text-[#A3A3A3] mt-0.5 tabular-nums">
            {purchased} of {total} {total === 1 ? 'item' : 'items'} purchased
            {remaining > 0 ? ` · ${remaining} left` : ''}
          </p>
        </div>
        <span className="font-display text-2xl font-bold text-[#FFF21A] tabular-nums leading-none">
          {percentage}%
        </span>
      </div>

      <div
        className="mt-3.5 h-2.5 w-full rounded-full bg-[#303030] overflow-hidden"
        role="progressbar"
        aria-valuenow={percentage}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`${percentage} percent purchased`}
      >
        <div
          className="h-full w-full bg-[#FFF21A] rounded-full origin-left transition-transform duration-300 ease-out"
          style={{ transform: `scaleX(${Math.max(0, Math.min(1, percentage / 100))})` }}
        />
      </div>

      <div className="mt-3 grid grid-cols-3 gap-2 pt-3 border-t border-[#3A3A3A]/70 text-center">
        <div>
          <div className="text-[15px] font-bold text-white tabular-nums">{total}</div>
          <div className="text-[11px] text-[#A3A3A3]">Total</div>
        </div>
        <div>
          <div className="text-[15px] font-bold text-[#FFF21A] tabular-nums">{purchased}</div>
          <div className="text-[11px] text-[#A3A3A3]">Purchased</div>
        </div>
        <div>
          <div className="text-[15px] font-bold text-[#A66BFF] tabular-nums">{remaining}</div>
          <div className="text-[11px] text-[#A3A3A3]">Remaining</div>
        </div>
      </div>
    </section>
  );
};
