import React from 'react';
import { AppTab } from '../types/basket';
import { History, LayoutGrid, ListChecks, ShoppingBasket } from 'lucide-react';

interface BottomNavigationProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  listsCount: number;
  historyCount: number;
}

export const BottomNavigation: React.FC<BottomNavigationProps> = ({
  activeTab,
  onSelectTab,
  listsCount,
  historyCount,
}) => {
  const items: {
    id: AppTab;
    label: string;
    Icon: React.FC<{ className?: string }>;
    accentText: string;
    accentBar: string;
    count?: number;
  }[] = [
    {
      id: 'home',
      label: 'Home',
      Icon: ShoppingBasket,
      accentText: 'text-[#FFF21A]',
      accentBar: 'bg-[#FFF21A]',
    },
    {
      id: 'lists',
      label: 'My Lists',
      Icon: ListChecks,
      accentText: 'text-[#FFF21A]',
      accentBar: 'bg-[#FFF21A]',
      count: listsCount,
    },
    {
      id: 'categories',
      label: 'Categories',
      Icon: LayoutGrid,
      accentText: 'text-[#FFF21A]',
      accentBar: 'bg-[#FFF21A]',
    },
    {
      id: 'history',
      label: 'History',
      Icon: History,
      accentText: 'text-[#A66BFF]',
      accentBar: 'bg-[#A66BFF]',
      count: historyCount,
    },
  ];

  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#171717]/95 backdrop-blur-lg border-t border-[#3A3A3A] pb-safe"
    >
      <div className="grid grid-cols-4 h-[60px]">
        {items.map(({ id, label, Icon, accentText, accentBar, count }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTab(id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex flex-col items-center justify-center gap-1 min-h-[44px] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#FFF21A] ${
                isActive ? accentText : 'text-[#A3A3A3] active:text-white'
              }`}
            >
              <span
                className={`absolute top-0 w-9 h-[3px] rounded-b-full transition-opacity duration-200 ${accentBar} ${
                  isActive ? 'opacity-100' : 'opacity-0'
                }`}
              />
              <div className="relative flex items-center justify-center">
                <Icon className="w-[21px] h-[21px]" />
                {typeof count === 'number' && count > 0 && (
                  <span
                    className={`absolute -top-1.5 -right-2.5 min-w-[16px] h-[16px] px-1 rounded-full text-[10px] font-bold flex items-center justify-center tabular-nums leading-none ${
                      id === 'history'
                        ? 'bg-[#A66BFF] text-[#171717]'
                        : 'bg-[#FFF21A] text-[#171717]'
                    }`}
                  >
                    {count > 99 ? '99+' : count}
                  </span>
                )}
              </div>
              <span className="text-[11px] font-medium leading-none whitespace-nowrap">
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
