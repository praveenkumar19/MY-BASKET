import React from 'react';
import { AppTab } from '../types/basket';
import { History, LayoutGrid, ListChecks, Settings, ShoppingBasket } from 'lucide-react';

interface HeaderProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  listsCount: number;
  historyCount: number;
}

export const BrandMark: React.FC<{ className?: string }> = ({ className = 'w-7 h-7' }) => (
  <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
    <path d="M21 28L27 16C28 14 30 14 31 16L32 18" fill="none" stroke="#A66BFF" strokeWidth="4.2" strokeLinecap="round" />
    <path d="M43 28L37 16C36 14 34 14 33 16L32 18" fill="none" stroke="#A66BFF" strokeWidth="4.2" strokeLinecap="round" />
    <circle cx="32" cy="17" r="2.8" fill="#FFF21A" />
    <rect x="11" y="27" width="42" height="7" rx="3.5" fill="#FFF21A" />
    <path d="M15 36H49L45 50C44.5 52 42.6 53 40.5 53H23.5C21.4 53 19.5 52 19 50L15 36Z" fill="#FFF21A" />
    <rect x="24" y="40" width="3.5" height="9" rx="1.75" fill="#171717" />
    <rect x="30.25" y="40" width="3.5" height="9" rx="1.75" fill="#171717" />
    <rect x="36.5" y="40" width="3.5" height="9" rx="1.75" fill="#171717" />
  </svg>
);

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onSelectTab,
  listsCount,
  historyCount,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-[#171717]/92 backdrop-blur-md border-b border-[#3A3A3A]/70 pt-safe">
      <div className="max-w-6xl mx-auto px-4 md:px-6 h-[52px] md:h-[60px] flex items-center justify-between gap-4">
        {/* Zone 1: Brand */}
        <button
          type="button"
          onClick={() => onSelectTab('home')}
          className="flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFF21A] rounded-lg min-h-[40px] cursor-pointer"
          aria-label="Go to My Basket Home"
        >
          <BrandMark className="w-7 h-7" />
          <span className="font-display font-bold text-lg tracking-tight text-white">
            My Basket
          </span>
        </button>

        {/* Zone 2: Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-1" aria-label="Primary navigation">
          <button
            type="button"
            onClick={() => onSelectTab('home')}
            className={`px-3.5 py-2 rounded-xl text-sm font-medium flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              activeTab === 'home'
                ? 'text-[#FFF21A] bg-[#242424]'
                : 'text-[#A3A3A3] hover:text-white hover:bg-[#242424]/60'
            }`}
          >
            <ShoppingBasket className="w-4 h-4" />
            <span>Home</span>
          </button>

          <button
            type="button"
            onClick={() => onSelectTab('lists')}
            className={`px-3.5 py-2 rounded-xl text-sm font-medium flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              activeTab === 'lists'
                ? 'text-[#FFF21A] bg-[#242424]'
                : 'text-[#A3A3A3] hover:text-white hover:bg-[#242424]/60'
            }`}
          >
            <ListChecks className="w-4 h-4" />
            <span>My Lists</span>
            <span className="text-xs font-semibold tabular-nums text-[#FFF21A]">
              ({listsCount})
            </span>
          </button>

          <button
            type="button"
            onClick={() => onSelectTab('categories')}
            className={`px-3.5 py-2 rounded-xl text-sm font-medium flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              activeTab === 'categories'
                ? 'text-[#FFF21A] bg-[#242424]'
                : 'text-[#A3A3A3] hover:text-white hover:bg-[#242424]/60'
            }`}
          >
            <LayoutGrid className="w-4 h-4" />
            <span>Categories</span>
          </button>

          <button
            type="button"
            onClick={() => onSelectTab('history')}
            className={`px-3.5 py-2 rounded-xl text-sm font-medium flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              activeTab === 'history'
                ? 'text-[#A66BFF] bg-[#242424]'
                : 'text-[#A3A3A3] hover:text-white hover:bg-[#242424]/60'
            }`}
          >
            <History className="w-4 h-4" />
            <span>History</span>
            {historyCount > 0 && (
              <span className="text-xs font-semibold tabular-nums text-[#A66BFF]">
                ({historyCount})
              </span>
            )}
          </button>
        </nav>

        {/* Zone 3: Settings */}
        <button
          type="button"
          onClick={() => onSelectTab('settings')}
          className={`min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl transition-colors cursor-pointer ${
            activeTab === 'settings'
              ? 'text-[#FFF21A] bg-[#242424]'
              : 'text-[#A3A3A3] hover:text-white'
          }`}
          aria-label="Open Settings"
        >
          <Settings className="w-5 h-5" />
        </button>
      </div>
    </header>
  );
};
