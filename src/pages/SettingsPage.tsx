import React, { useState } from 'react';
import { Database, History, ListChecks, RotateCcw } from 'lucide-react';
import { ConfirmModal } from '../components/ConfirmModal';
import { BrandMark } from '../components/Header';
import { PWAInstallBanner } from '../components/PWAInstallBanner';
import { getStorageSizeLabel } from '../utils/storage';

interface SettingsPageProps {
  listsCount: number;
  activeItemsCount: number;
  historyCount: number;
  totalPurchasedItems: number;
  customProductsCount: number;
  onClearActiveLists: () => void;
  onClearHistory: () => void;
  onResetAll: () => void;
}

type ConfirmAction = 'clear-lists' | 'clear-history' | 'reset-all' | null;

export const SettingsPage: React.FC<SettingsPageProps> = ({
  listsCount,
  activeItemsCount,
  historyCount,
  totalPurchasedItems,
  customProductsCount,
  onClearActiveLists,
  onClearHistory,
  onResetAll,
}) => {
  const [confirmAction, setConfirmAction] = useState<ConfirmAction>(null);
  const storageSize = getStorageSizeLabel();

  const handleConfirm = () => {
    if (confirmAction === 'clear-lists') onClearActiveLists();
    if (confirmAction === 'clear-history') onClearHistory();
    if (confirmAction === 'reset-all') onResetAll();
    setConfirmAction(null);
  };

  const confirmConfig = {
    'clear-lists': {
      title: 'Clear all active lists?',
      description: `Remove all ${listsCount} active ${listsCount === 1 ? 'list' : 'lists'} (${activeItemsCount} items)? Your completed shopping history will remain safe.`,
      label: 'Clear Lists',
    },
    'clear-history': {
      title: 'Clear shopping history?',
      description: `Permanently remove all ${historyCount} completed shopping ${historyCount === 1 ? 'list' : 'lists'}?`,
      label: 'Clear History',
    },
    'reset-all': {
      title: 'Reset all app data?',
      description:
        'This permanently erases all named lists, history, custom products, and uploaded photos from this browser.',
      label: 'Reset All',
    },
  };

  return (
    <div className="max-w-3xl mx-auto px-4 md:px-6 pt-5 md:pt-8 mb-nav-safe space-y-6">
      <div>
        <p className="text-xs font-medium text-[#FFF21A]">Preferences &amp; Data</p>
        <h1 className="font-display font-bold text-3xl md:text-4xl tracking-tight text-white mt-1">
          Settings
        </h1>
        <p className="text-sm text-[#A3A3A3] mt-1">
          Manage your named shopping lists, photos, and local storage.
        </p>
      </div>

      <section className="bg-[#242424] border border-[#3A3A3A] rounded-2xl p-5 flex items-center gap-4">
        <div className="w-14 h-14 rounded-2xl bg-[#171717] border border-[#3A3A3A] flex items-center justify-center shrink-0">
          <BrandMark className="w-9 h-9" />
        </div>
        <div className="min-w-0">
          <h2 className="font-display font-bold text-lg text-white">My Basket</h2>
          <p className="text-xs text-[#A3A3A3] mt-0.5 leading-relaxed">
            Smart Indian Grocery Assistant with named lists, bilingual search, and offline history.
          </p>
        </div>
      </section>

      <PWAInstallBanner />

      <section className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <div className="bg-[#242424] border border-[#3A3A3A] rounded-2xl p-4">
          <ListChecks className="w-4 h-4 text-[#FFF21A] mb-2" aria-hidden="true" />
          <div className="font-display text-2xl font-bold text-white tabular-nums">
            {listsCount}
          </div>
          <div className="text-xs text-[#A3A3A3] mt-0.5">Active lists</div>
        </div>
        <div className="bg-[#242424] border border-[#3A3A3A] rounded-2xl p-4">
          <History className="w-4 h-4 text-[#A66BFF] mb-2" aria-hidden="true" />
          <div className="font-display text-2xl font-bold text-white tabular-nums">
            {totalPurchasedItems}
          </div>
          <div className="text-xs text-[#A3A3A3] mt-0.5 tabular-nums">
            Purchased · {historyCount} trips
          </div>
        </div>
        <div className="col-span-2 sm:col-span-1 bg-[#242424] border border-[#3A3A3A] rounded-2xl p-4">
          <Database className="w-4 h-4 text-[#A3A3A3] mb-2" aria-hidden="true" />
          <div className="font-display text-2xl font-bold text-white tabular-nums">
            {storageSize}
          </div>
          <div className="text-xs text-[#A3A3A3] mt-0.5 tabular-nums">
            Local storage · {customProductsCount} custom
          </div>
        </div>
      </section>

      <section className="bg-[#242424] border border-[#3A3A3A] rounded-2xl overflow-hidden divide-y divide-[#3A3A3A]/70">
        <div className="p-4 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <h3 className="text-sm font-semibold text-white">Clear active shopping lists</h3>
            <p className="text-xs text-[#A3A3A3] mt-0.5 tabular-nums">
              {listsCount} active {listsCount === 1 ? 'list' : 'lists'} · {activeItemsCount} items
            </p>
          </div>
          <button
            type="button"
            disabled={activeItemsCount === 0 && listsCount <= 1}
            onClick={() => setConfirmAction('clear-lists')}
            className="shrink-0 h-10 px-4 rounded-xl bg-[#303030] border border-[#3A3A3A] text-white text-xs font-semibold hover:border-[#FFF21A] disabled:opacity-40 cursor-pointer whitespace-nowrap"
          >
            Clear Lists
          </button>
        </div>

        <div className="p-4 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <h3 className="text-sm font-semibold text-white">Clear shopping history</h3>
            <p className="text-xs text-[#A3A3A3] mt-0.5 tabular-nums">
              {historyCount} completed {historyCount === 1 ? 'session' : 'sessions'}
            </p>
          </div>
          <button
            type="button"
            disabled={historyCount === 0}
            onClick={() => setConfirmAction('clear-history')}
            className="shrink-0 h-10 px-4 rounded-xl bg-[#303030] border border-[#3A3A3A] text-white text-xs font-semibold hover:border-[#A66BFF] disabled:opacity-40 cursor-pointer whitespace-nowrap"
          >
            Clear History
          </button>
        </div>

        <div className="p-4 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <h3 className="text-sm font-semibold text-white">Reset application data</h3>
            <p className="text-xs text-[#A3A3A3] mt-0.5">
              Erases all lists, history, custom items, and uploaded photos.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setConfirmAction('reset-all')}
            className="shrink-0 h-10 px-4 rounded-xl bg-[#171717] border border-[#A66BFF]/60 text-[#A66BFF] text-xs font-semibold flex items-center gap-1.5 hover:bg-[#A66BFF] hover:text-[#171717] transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset All</span>
          </button>
        </div>
      </section>

      <p className="px-2 text-center text-xs text-[#777777] leading-relaxed">
        All named lists, photos, and shopping sessions are stored privately on this device using browser Local Storage.
      </p>

      <ConfirmModal
        open={Boolean(confirmAction)}
        title={confirmAction ? confirmConfig[confirmAction].title : ''}
        description={confirmAction ? confirmConfig[confirmAction].description : ''}
        confirmLabel={confirmAction ? confirmConfig[confirmAction].label : 'Confirm'}
        onCancel={() => setConfirmAction(null)}
        onConfirm={handleConfirm}
      />
    </div>
  );
};
