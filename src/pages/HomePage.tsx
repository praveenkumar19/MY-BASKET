import React, { useMemo, useRef, useState } from 'react';
import { Check, ChevronRight, Pencil, Plus } from 'lucide-react';
import { CATEGORY_SHORT_LABELS, QUICK_ADD_IDS } from '../data/products';
import { Product, ProductCategory, ShoppingList } from '../types/basket';
import { EmptyState } from '../components/EmptyState';
import { ProductArtwork } from '../components/ProductArtwork';
import { ProgressTracker } from '../components/ProgressTracker';
import { PWAInstallBanner } from '../components/PWAInstallBanner';
import { SearchBar } from '../components/SearchBar';
import { ShoppingListItem } from '../components/ShoppingListItem';

interface HomePageProps {
  products: Product[];
  lists: ShoppingList[];
  currentList: ShoppingList | null;
  onSelectList: (id: string) => void;
  onOpenCreateList: () => void;
  onOpenRenameList: (list: ShoppingList) => void;
  onOpenAllLists: () => void;
  onOpenCategories: () => void;
  onSelectToAdd: (product: Product) => void;
  onEditExisting: (itemId: string) => void;
  onOpenCustomModal: (initialName: string) => void;
  onToggleItem: (itemId: string) => void;
  onDeleteItem: (itemId: string) => void;
  resolveImage: (productId: string, fallback?: string) => string | undefined;
}

export const HomePage: React.FC<HomePageProps> = ({
  products,
  lists,
  currentList,
  onSelectList,
  onOpenCreateList,
  onOpenRenameList,
  onOpenAllLists,
  onOpenCategories,
  onSelectToAdd,
  onEditExisting,
  onOpenCustomModal,
  onToggleItem,
  onDeleteItem,
  resolveImage,
}) => {
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const [filter, setFilter] = useState<'All' | ProductCategory>('All');

  const activeItems = currentList?.items || [];
  const purchasedCount = useMemo(
    () => activeItems.filter((item) => item.checked).length,
    [activeItems]
  );

  const presentCategories = useMemo(() => {
    const set = new Set<ProductCategory>();
    for (const item of activeItems) set.add(item.category);
    return Array.from(set);
  }, [activeItems]);

  const effectiveFilter =
    filter !== 'All' && !presentCategories.includes(filter) ? 'All' : filter;

  const displayedItems = useMemo(() => {
    const base =
      effectiveFilter === 'All'
        ? activeItems
        : activeItems.filter((item) => item.category === effectiveFilter);
    return [...base].sort((a, b) => Number(a.checked) - Number(b.checked));
  }, [activeItems, effectiveFilter]);

  const quickAddProducts = useMemo(() => {
    return QUICK_ADD_IDS.map((id) => products.find((p) => p.id === id)).filter(
      (p): p is Product => Boolean(p)
    );
  }, [products]);

  const focusSearch = () => {
    searchInputRef.current?.focus();
    searchInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-6 pt-4 md:pt-8 mb-nav-safe">
      {/* Top Active List Bar / Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5">
        <div className="min-w-0">
          <p className="text-xs font-medium text-[#FFF21A]">Ready for shopping?</p>
          <div className="flex items-center gap-2 mt-0.5">
            <h1 className="font-display font-bold text-2xl sm:text-3xl md:text-4xl tracking-tight text-white truncate">
              {currentList ? currentList.name : 'My Basket'}
            </h1>
            {currentList && (
              <button
                type="button"
                onClick={() => onOpenRenameList(currentList)}
                aria-label="Rename current shopping list"
                className="min-w-[36px] min-h-[36px] rounded-xl bg-[#242424] border border-[#3A3A3A] text-[#A3A3A3] hover:text-[#FFF21A] hover:border-[#FFF21A] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          <p className="text-xs sm:text-sm text-[#A3A3A3] mt-1 tabular-nums">
            {lists.length} active {lists.length === 1 ? 'list' : 'lists'} · {products.length} products in English &amp; Thanglish
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenCreateList}
          className="hidden sm:inline-flex items-center justify-center gap-2 h-11 px-4 rounded-xl bg-[#FFF21A] text-[#171717] text-sm font-bold hover:brightness-95 active:scale-[0.98] transition-transform cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4 stroke-[2.8]" />
          <span>Create New List</span>
        </button>
      </div>

      {/* Horizontal Named List Switcher */}
      {lists.length > 0 && (
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 mb-5 -mx-4 px-4 md:mx-0 md:px-0">
          {lists.map((list) => {
            const isSelected = currentList?.id === list.id;
            const done = list.items.filter((i) => i.checked).length;
            return (
              <button
                key={list.id}
                type="button"
                onClick={() => onSelectList(list.id)}
                className={`shrink-0 h-10 px-3.5 rounded-xl text-xs font-semibold border flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
                  isSelected
                    ? 'bg-[#FFF21A] text-[#171717] border-[#FFF21A]'
                    : 'bg-[#242424] text-white border-[#3A3A3A] hover:border-[#A3A3A3]'
                }`}
              >
                <span className="truncate max-w-[140px]">{list.name}</span>
                <span
                  className={`tabular-nums ${
                    isSelected ? 'text-[#171717]/75' : 'text-[#A3A3A3]'
                  }`}
                >
                  {done}/{list.items.length}
                </span>
              </button>
            );
          })}
          {lists.length > 1 && (
            <button
              type="button"
              onClick={onOpenAllLists}
              className="shrink-0 h-10 px-3 rounded-xl text-xs font-medium text-[#A66BFF] hover:underline flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <span>Manage</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Left Column on Desktop / Sticky Search on Mobile */}
        <div className="lg:col-span-5 space-y-5 lg:sticky lg:top-[84px]">
          {/* Sticky Search Bar */}
          <div className="sticky top-[52px] md:static z-20 -mx-4 px-4 py-2 md:m-0 md:p-0 bg-[#171717]/95 md:bg-transparent backdrop-blur-md md:backdrop-blur-none">
            <SearchBar
              products={products}
              activeItems={activeItems}
              onSelectToAdd={onSelectToAdd}
              onEditExisting={(item) => onEditExisting(item.id)}
              onOpenCustomModal={onOpenCustomModal}
              resolveImage={resolveImage}
              inputRef={searchInputRef}
            />
          </div>

          {/* Progress Tracker for active named list */}
          {currentList && activeItems.length > 0 && (
            <ProgressTracker total={activeItems.length} purchased={purchasedCount} />
          )}

          {/* Quick Add Custom Product + Browse Categories CTA */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => onOpenCustomModal('')}
              className="h-12 px-3.5 rounded-2xl bg-[#242424] border border-[#3A3A3A] hover:border-[#A66BFF] flex items-center justify-between gap-2 text-left transition-colors cursor-pointer active:scale-[0.98]"
            >
              <span className="text-xs font-semibold text-white truncate">
                Custom Item
              </span>
              <Plus className="w-4 h-4 text-[#A66BFF] shrink-0" />
            </button>

            <button
              type="button"
              onClick={onOpenCategories}
              className="h-12 px-3.5 rounded-2xl bg-[#242424] border border-[#3A3A3A] hover:border-[#FFF21A] flex items-center justify-between gap-2 text-left transition-colors cursor-pointer active:scale-[0.98]"
            >
              <span className="text-xs font-semibold text-white truncate">
                All Categories
              </span>
              <ChevronRight className="w-4 h-4 text-[#FFF21A] shrink-0" />
            </button>
          </div>

          <PWAInstallBanner compact />
        </div>

        {/* Right Column: Featured Real-Photo Essentials + Active List */}
        <div className="lg:col-span-7 space-y-5">
          {/* Quick Add Strip */}
          <div>
            <div className="flex items-center justify-between mb-2.5 px-0.5">
              <h2 className="text-sm font-semibold text-white">Quick Add Staples</h2>
              <button
                type="button"
                onClick={onOpenCategories}
                className="text-xs font-medium text-[#A66BFF] hover:underline cursor-pointer whitespace-nowrap"
              >
                Browse all
              </button>
            </div>
            <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-1 -mx-4 px-4 md:mx-0 md:px-0">
              {quickAddProducts.map((product) => {
                const existing = activeItems.find(
                  (i) =>
                    i.productId === product.id ||
                    i.name.toLowerCase() === product.name.toLowerCase()
                );
                return (
                  <button
                    key={product.id}
                    type="button"
                    onClick={() =>
                      existing ? onEditExisting(existing.id) : onSelectToAdd(product)
                    }
                    className={`shrink-0 w-[92px] p-2 rounded-2xl border flex flex-col items-center text-center gap-1.5 transition-colors cursor-pointer active:scale-[0.97] ${
                      existing
                        ? 'bg-[#1D1D1D] border-[#FFF21A]/60'
                        : 'bg-[#242424] border-[#3A3A3A] hover:border-[#A3A3A3]'
                    }`}
                  >
                    <div className="relative">
                      <ProductArtwork
                        image={resolveImage(product.id, product.image)}
                        name={product.name}
                        category={product.category}
                        size="lg"
                      />
                      <span
                        className={`absolute -bottom-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center border-2 border-[#242424] ${
                          existing
                            ? 'bg-[#FFF21A] text-[#171717]'
                            : 'bg-[#303030] text-white'
                        }`}
                      >
                        {existing ? (
                          <Check className="w-3 h-3 stroke-[3]" />
                        ) : (
                          <Plus className="w-3 h-3 stroke-[2.5]" />
                        )}
                      </span>
                    </div>
                    <span className="text-[11px] font-semibold text-white truncate w-full leading-tight">
                      {product.name}
                    </span>
                    <span className="text-[10px] text-[#A3A3A3] truncate w-full leading-none">
                      {product.thanglish}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Shopping List Items */}
          {!currentList ? (
            <EmptyState
              variant="basket"
              onAction={onOpenCreateList}
              actionLabel="Create New List"
            />
          ) : activeItems.length > 0 ? (
            <section aria-label={`${currentList.name} items`} className="space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 px-0.5">
                <h2 className="text-sm font-semibold text-white tabular-nums">
                  {currentList.name} · {activeItems.length}
                </h2>
                {presentCategories.length > 1 && (
                  <div className="flex items-center gap-1 overflow-x-auto no-scrollbar pb-0.5">
                    <button
                      type="button"
                      onClick={() => setFilter('All')}
                      className={`shrink-0 px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap border ${
                        effectiveFilter === 'All'
                          ? 'bg-[#303030] text-[#FFF21A] border-[#FFF21A]/40'
                          : 'bg-[#242424] text-[#A3A3A3] border-[#3A3A3A] hover:text-white'
                      }`}
                    >
                      All
                    </button>
                    {presentCategories.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setFilter(cat)}
                        className={`shrink-0 px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap border ${
                          effectiveFilter === cat
                            ? 'bg-[#303030] text-[#FFF21A] border-[#FFF21A]/40'
                            : 'bg-[#242424] text-[#A3A3A3] border-[#3A3A3A] hover:text-white'
                        }`}
                      >
                        {CATEGORY_SHORT_LABELS[cat]}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-2.5">
                {displayedItems.map((item) => (
                  <ShoppingListItem
                    key={item.id}
                    item={item}
                    image={resolveImage(item.productId, item.image)}
                    onToggle={onToggleItem}
                    onEdit={(i) => onEditExisting(i.id)}
                    onDelete={onDeleteItem}
                  />
                ))}
              </div>
            </section>
          ) : (
            <EmptyState
              variant="basket"
              onAction={focusSearch}
              actionLabel={`Add items to ${currentList.name}`}
            />
          )}
        </div>
      </div>

      {/* Floating Create List Button on Mobile */}
      <button
        type="button"
        onClick={onOpenCreateList}
        aria-label="Create new shopping list"
        className="sm:hidden fixed right-4 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-30 h-12 px-4 rounded-full bg-[#FFF21A] text-[#171717] text-xs font-bold shadow-xl shadow-black/50 flex items-center gap-1.5 active:scale-95 transition-transform cursor-pointer"
      >
        <Plus className="w-4 h-4 stroke-[3]" />
        <span>New List</span>
      </button>
    </div>
  );
};
