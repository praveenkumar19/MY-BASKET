import React from 'react';
import { Plus } from 'lucide-react';
import { ShoppingList } from '../types/basket';
import { EmptyState } from '../components/EmptyState';
import { ShoppingListCard } from '../components/ShoppingListCard';

interface ListsPageProps {
  lists: ShoppingList[];
  currentListId: string;
  onOpenList: (id: string) => void;
  onCreateList: () => void;
  onRenameList: (list: ShoppingList) => void;
  onDuplicateList: (list: ShoppingList) => void;
  onDeleteList: (list: ShoppingList) => void;
  resolveImage: (productId: string, fallback?: string) => string | undefined;
}

export const ListsPage: React.FC<ListsPageProps> = ({
  lists,
  currentListId,
  onOpenList,
  onCreateList,
  onRenameList,
  onDuplicateList,
  onDeleteList,
  resolveImage,
}) => {
  const totalItems = lists.reduce((acc, l) => acc + l.items.length, 0);
  const totalPurchased = lists.reduce(
    (acc, l) => acc + l.items.filter((i) => i.checked).length,
    0
  );

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-6 pt-5 md:pt-8 mb-nav-safe">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
        <div>
          <p className="text-xs font-medium text-[#FFF21A]">Active Shopping Lists</p>
          <h1 className="font-display font-bold text-3xl md:text-4xl tracking-tight text-white mt-1">
            My Lists
          </h1>
          <p className="text-sm text-[#A3A3A3] mt-1 tabular-nums">
            {lists.length} {lists.length === 1 ? 'list' : 'lists'} · {totalPurchased}/{totalItems} products purchased
          </p>
        </div>

        <button
          type="button"
          onClick={onCreateList}
          className="inline-flex items-center justify-center gap-2 h-11 px-4 rounded-xl bg-[#FFF21A] text-[#171717] text-sm font-bold hover:brightness-95 active:scale-[0.98] transition-transform cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4 stroke-[2.8]" />
          <span>Create New List</span>
        </button>
      </div>

      {lists.length === 0 ? (
        <div className="max-w-lg mx-auto">
          <EmptyState
            variant="basket"
            onAction={onCreateList}
            actionLabel="Create New List"
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {lists.map((list) => (
            <ShoppingListCard
              key={list.id}
              list={list}
              isActive={list.id === currentListId}
              onOpen={onOpenList}
              onRename={onRenameList}
              onDuplicate={onDuplicateList}
              onDelete={onDeleteList}
              resolveImage={resolveImage}
            />
          ))}
        </div>
      )}
    </div>
  );
};
