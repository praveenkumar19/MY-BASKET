import React, { useState } from 'react';
import { CheckCircle2, Eye, RotateCcw, Trash2, X } from 'lucide-react';
import { HistorySession } from '../types/basket';
import { formatSessionDate, formatSessionTime } from '../utils/storage';
import { ConfirmModal } from '../components/ConfirmModal';
import { EmptyState } from '../components/EmptyState';
import { ProductArtwork } from '../components/ProductArtwork';

interface HistoryPageProps {
  sessions: HistorySession[];
  onBuyAgain: (session: HistorySession) => void;
  onDeleteSession: (id: string) => void;
  onGoToLists: () => void;
  resolveImage: (productId: string, fallback?: string) => string | undefined;
}

export const HistoryPage: React.FC<HistoryPageProps> = ({
  sessions,
  onBuyAgain,
  onDeleteSession,
  onGoToLists,
  resolveImage,
}) => {
  const [selectedSession, setSelectedSession] = useState<HistorySession | null>(null);
  const [sessionToDelete, setSessionToDelete] = useState<HistorySession | null>(null);

  const totalProductsBought = sessions.reduce((acc, s) => acc + s.totalItems, 0);

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-6 pt-5 md:pt-8 mb-nav-safe">
      <div className="mb-6">
        <p className="text-xs font-medium text-[#A66BFF]">Completed Trips</p>
        <h1 className="font-display font-bold text-3xl md:text-4xl tracking-tight text-white mt-1">
          Shopping History
        </h1>
        <p className="text-sm text-[#A3A3A3] mt-1 tabular-nums">
          {sessions.length > 0
            ? `${sessions.length} completed ${sessions.length === 1 ? 'list' : 'lists'} · ${totalProductsBought} products purchased`
            : 'Every completed shopping list is saved with its name and products.'}
        </p>
      </div>

      {sessions.length === 0 ? (
        <div className="max-w-lg mx-auto">
          <EmptyState
            variant="history"
            onAction={onGoToLists}
            actionLabel="Go to My Lists"
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {sessions.map((session) => (
            <article
              key={session.id}
              className="bg-[#242424] border border-[#3A3A3A] rounded-2xl p-4 flex flex-col justify-between gap-4 animate-fade-up"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h2 className="font-display font-bold text-lg text-white truncate">
                      {session.listName}
                    </h2>
                    <p className="text-xs text-[#A3A3A3] mt-0.5 tabular-nums">
                      {formatSessionDate(session.completedAt)} · {formatSessionTime(session.completedAt)}
                    </p>
                  </div>
                  <div className="shrink-0 flex items-center gap-1 text-xs font-semibold text-[#A66BFF] whitespace-nowrap">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Completed</span>
                  </div>
                </div>

                <div className="mt-3 text-xs text-[#A3A3A3] tabular-nums">
                  Purchased: <strong className="text-white">{session.totalItems}/{session.totalItems}</strong> products
                </div>

                {/* Real product preview thumbnails */}
                <div className="mt-3 flex items-center gap-1.5">
                  {session.items.slice(0, 4).map((item, idx) => (
                    <ProductArtwork
                      key={`${session.id}-${item.productId}-${idx}`}
                      image={resolveImage(item.productId, item.image)}
                      name={item.name}
                      category={item.category}
                      size="sm"
                    />
                  ))}
                  {session.items.length > 4 && (
                    <span className="text-xs font-semibold text-[#A66BFF] tabular-nums pl-1 whitespace-nowrap">
                      +{session.items.length - 4}
                    </span>
                  )}
                </div>
              </div>

              <div className="pt-3 border-t border-[#3A3A3A]/70 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onBuyAgain(session)}
                  className="flex-1 h-10 rounded-xl bg-[#A66BFF] text-[#171717] text-xs font-bold flex items-center justify-center gap-1.5 hover:brightness-105 active:scale-[0.98] transition-transform cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span>Buy Again</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedSession(session)}
                  className="h-10 px-3 rounded-xl bg-[#303030] border border-[#3A3A3A] text-white text-xs font-semibold flex items-center justify-center gap-1.5 hover:border-[#A3A3A3] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Details</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSessionToDelete(session)}
                  aria-label={`Delete ${session.listName}`}
                  className="w-10 h-10 rounded-xl bg-[#303030] border border-[#3A3A3A] text-[#A3A3A3] hover:text-[#FF8A8A] hover:border-[#FF8A8A]/50 flex items-center justify-center transition-colors cursor-pointer shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Details Modal */}
      {selectedSession && (
        <div
          className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/75 backdrop-blur-xs"
          onClick={() => setSelectedSession(null)}
          role="dialog"
          aria-modal="true"
          aria-label={selectedSession.listName}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full md:max-w-lg max-h-[84vh] flex flex-col bg-[#242424] border-t md:border border-[#3A3A3A] rounded-t-3xl md:rounded-3xl overflow-hidden animate-sheet-up shadow-2xl shadow-black/60"
          >
            <div className="p-5 pb-4 border-b border-[#3A3A3A] shrink-0">
              <div className="md:hidden w-10 h-1 bg-[#3A3A3A] rounded-full mx-auto mb-3" aria-hidden="true" />
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-display font-bold text-xl text-white">
                    {selectedSession.listName}
                  </h3>
                  <p className="text-xs text-[#A3A3A3] mt-1 tabular-nums">
                    {formatSessionDate(selectedSession.completedAt)} ·{' '}
                    {formatSessionTime(selectedSession.completedAt)} ·{' '}
                    <span className="text-[#A66BFF] font-medium">
                      Completed ({selectedSession.totalItems}/{selectedSession.totalItems})
                    </span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedSession(null)}
                  aria-label="Close session details"
                  className="min-w-[44px] min-h-[44px] -mr-2 flex items-center justify-center rounded-xl text-[#A3A3A3] hover:text-white hover:bg-[#303030] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-4 overflow-y-auto divide-y divide-[#3A3A3A]/70">
              {selectedSession.items.map((item, idx) => (
                <div
                  key={`${selectedSession.id}-detail-${item.productId}-${idx}`}
                  className="py-3 flex items-center gap-3"
                >
                  <ProductArtwork
                    image={resolveImage(item.productId, item.image)}
                    name={item.name}
                    category={item.category}
                    size="md"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="text-[15px] font-semibold text-white truncate">
                      {item.name}
                    </div>
                    <div className="text-xs text-[#A3A3A3] truncate mt-0.5">
                      {item.thanglish &&
                      item.thanglish.toLowerCase() !== item.name.toLowerCase()
                        ? `${item.thanglish} · ${item.category}`
                        : item.category}
                    </div>
                  </div>
                  <span className="text-sm font-semibold text-[#FFF21A] tabular-nums shrink-0">
                    {item.quantity}
                  </span>
                </div>
              ))}
            </div>

            <div className="p-4 pt-3 border-t border-[#3A3A3A] flex items-center gap-2.5 pb-safe shrink-0">
              <button
                type="button"
                onClick={() => {
                  onBuyAgain(selectedSession);
                  setSelectedSession(null);
                }}
                className="flex-1 h-12 rounded-xl bg-[#A66BFF] text-[#171717] text-sm font-bold flex items-center justify-center gap-2 hover:brightness-105 active:scale-[0.98] transition-transform cursor-pointer"
              >
                <RotateCcw className="w-4 h-4 stroke-[2.5]" />
                <span>Buy Again</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setSessionToDelete(selectedSession);
                  setSelectedSession(null);
                }}
                className="h-12 px-4 rounded-xl bg-[#303030] border border-[#3A3A3A] text-[#A3A3A3] hover:text-[#FF8A8A] text-sm font-semibold cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(sessionToDelete)}
        title="Delete history record?"
        description={
          sessionToDelete
            ? `Permanently delete "${sessionToDelete.listName}" (${formatSessionDate(sessionToDelete.completedAt)}) from your history?`
            : ''
        }
        confirmLabel="Delete"
        onCancel={() => setSessionToDelete(null)}
        onConfirm={() => {
          if (sessionToDelete) onDeleteSession(sessionToDelete.id);
          setSessionToDelete(null);
        }}
      />
    </div>
  );
};
