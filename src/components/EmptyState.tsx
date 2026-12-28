import React, { useState } from 'react';
import { History, Search, ShoppingBasket } from 'lucide-react';
import { EMPTY_HISTORY_IMAGE, HERO_PRODUCE_IMAGE } from '../data/products';

interface EmptyStateProps {
  variant: 'basket' | 'history';
  onAction?: () => void;
  actionLabel?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  variant,
  onAction,
  actionLabel,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  const isBasket = variant === 'basket';
  const imageSrc = isBasket ? HERO_PRODUCE_IMAGE : EMPTY_HISTORY_IMAGE;

  return (
    <div className="bg-[#242424] border border-[#3A3A3A] rounded-3xl overflow-hidden animate-fade-up">
      <div className="relative h-44 sm:h-52 w-full bg-[#171717] overflow-hidden">
        {!imgFailed ? (
          <img
            src={imageSrc}
            alt={isBasket ? 'Fresh fruits and vegetables in a black market basket' : 'Empty black wire shopping basket'}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-[#1C1C1C]">
            {isBasket ? (
              <ShoppingBasket className="w-16 h-16 text-[#FFF21A]/80" />
            ) : (
              <History className="w-16 h-16 text-[#A66BFF]/80" />
            )}
          </div>
        )}
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#242424] via-[#242424]/25 to-transparent"
          aria-hidden="true"
        />
      </div>

      <div className="px-6 pb-7 pt-2 text-center">
        <div
          className={`w-12 h-12 rounded-2xl mx-auto mb-3.5 flex items-center justify-center border ${
            isBasket
              ? 'bg-[#171717] border-[#FFF21A]/35 text-[#FFF21A]'
              : 'bg-[#171717] border-[#A66BFF]/35 text-[#A66BFF]'
          }`}
        >
          {isBasket ? (
            <ShoppingBasket className="w-6 h-6" />
          ) : (
            <History className="w-6 h-6" />
          )}
        </div>

        <h3 className="font-display font-bold text-xl text-white">
          {isBasket ? 'Your basket is empty!' : 'No shopping history yet.'}
        </h3>
        <p className="text-sm text-[#A3A3A3] mt-1.5 max-w-xs mx-auto leading-relaxed">
          {isBasket
            ? 'Search and add the fruits and vegetables you need.'
            : 'Your completed shopping trips will appear here.'}
        </p>

        {onAction && actionLabel && (
          <button
            type="button"
            onClick={onAction}
            className={`mt-5 h-11 px-5 rounded-xl text-sm font-bold inline-flex items-center justify-center gap-2 transition-transform active:scale-[0.98] cursor-pointer ${
              isBasket
                ? 'bg-[#FFF21A] text-[#171717] hover:brightness-95'
                : 'bg-[#A66BFF] text-[#171717] hover:brightness-105'
            }`}
          >
            {isBasket && <Search className="w-4 h-4" />}
            <span>{actionLabel}</span>
          </button>
        )}
      </div>
    </div>
  );
};
