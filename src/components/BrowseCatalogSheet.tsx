import React, { useEffect, useMemo, useState } from 'react';
import { Check, Plus, Search, X } from 'lucide-react';
import { CATEGORY_SHORT_LABELS } from '../data/products';
import { ALL_CATEGORIES, BasketItem, Product, ProductCategory } from '../types/basket';
import { searchProducts } from '../utils/search';
import { ProductArtwork } from './ProductArtwork';

interface BrowseCatalogSheetProps {
  open: boolean;
  initialCategory: ProductCategory | 'All';
  products: Product[];
  activeItems: BasketItem[];
  onClose: () => void;
  onSelectToAdd: (product: Product) => void;
  onEditExisting: (item: BasketItem) => void;
  resolveImage: (productId: string, fallback?: string) => string | undefined;
}

export const BrowseCatalogSheet: React.FC<BrowseCatalogSheetProps> = ({
  open,
  initialCategory,
  products,
  activeItems,
  onClose,
  onSelectToAdd,
  onEditExisting,
  resolveImage,
}) => {
  const [category, setCategory] = useState<ProductCategory | 'All'>(initialCategory);
  const [filterQuery, setFilterQuery] = useState('');

  useEffect(() => {
    setCategory(initialCategory);
    if (open) setFilterQuery('');
  }, [initialCategory, open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const countsByCategory = useMemo(() => {
    const counts = new Map<ProductCategory, number>();
    for (const p of products) counts.set(p.category, (counts.get(p.category) || 0) + 1);
    return counts;
  }, [products]);

  const activeByKey = useMemo(() => {
    const map = new Map<string, BasketItem>();
    for (const item of activeItems) {
      map.set(item.productId, item);
      map.set(item.name.toLowerCase(), item);
    }
    return map;
  }, [activeItems]);

  const displayedProducts = useMemo(() => {
    const trimmed = filterQuery.trim();
    if (trimmed) {
      return searchProducts(trimmed, products, 80, category).map((r) => r.product);
    }
    if (category === 'All') return products;
    return products.filter((p) => p.category === category);
  }, [filterQuery, products, category]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/75 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Browse all groceries"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full md:max-w-3xl max-h-[88vh] flex flex-col bg-[#242424] border-t md:border border-[#3A3A3A] rounded-t-3xl md:rounded-3xl overflow-hidden animate-sheet-up shadow-2xl shadow-black/60"
      >
        <div className="p-4 pb-3 border-b border-[#3A3A3A] shrink-0 space-y-3">
          <div className="md:hidden w-10 h-1 bg-[#3A3A3A] rounded-full mx-auto" aria-hidden="true" />
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="font-display font-bold text-xl text-white">
                {category === 'All' ? 'All Groceries' : category}
              </h3>
              <p className="text-xs text-[#A3A3A3] mt-0.5 tabular-nums">
                {displayedProducts.length} items · tap to add
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close browse sheet"
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[#A3A3A3] hover:text-white hover:bg-[#303030] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex items-center gap-2 bg-[#171717] border border-[#3A3A3A] focus-within:border-[#FFF21A] rounded-xl px-3 h-11 transition-colors">
            <Search className="w-4 h-4 text-[#A3A3A3] shrink-0" aria-hidden="true" />
            <input
              type="text"
              value={filterQuery}
              onChange={(e) => setFilterQuery(e.target.value)}
              placeholder="Filter in English or Thanglish..."
              className="flex-1 min-w-0 bg-transparent text-sm text-white placeholder:text-[#777777] focus:outline-none"
            />
            {filterQuery && (
              <button
                type="button"
                onClick={() => setFilterQuery('')}
                aria-label="Clear filter"
                className="p-1 text-[#A3A3A3] hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar -mx-4 px-4 md:mx-0 md:px-0">
            <button
              type="button"
              onClick={() => setCategory('All')}
              className={`shrink-0 h-9 px-3 rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap tabular-nums border ${
                category === 'All'
                  ? 'bg-[#FFF21A] text-[#171717] border-[#FFF21A]'
                  : 'bg-[#171717] text-[#A3A3A3] border-[#3A3A3A] hover:text-white'
              }`}
            >
              All ({products.length})
            </button>
            {ALL_CATEGORIES.map((cat) => {
              const count = countsByCategory.get(cat) || 0;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`shrink-0 h-9 px-3 rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap tabular-nums border ${
                    category === cat
                      ? 'bg-[#A66BFF] text-[#171717] border-[#A66BFF]'
                      : 'bg-[#171717] text-[#A3A3A3] border-[#3A3A3A] hover:text-white'
                  }`}
                >
                  {CATEGORY_SHORT_LABELS[cat]} ({count})
                </button>
              );
            })}
          </div>
        </div>

        <div className="p-4 overflow-y-auto pb-safe">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
            {displayedProducts.map((product) => {
              const existing =
                activeByKey.get(product.id) ||
                activeByKey.get(product.name.toLowerCase());
              const showThanglish =
                product.thanglish &&
                product.thanglish.toLowerCase() !== product.name.toLowerCase();
              return (
                <button
                  key={product.id}
                  type="button"
                  onClick={() =>
                    existing ? onEditExisting(existing) : onSelectToAdd(product)
                  }
                  className={`flex flex-col items-start p-3 rounded-2xl border text-left transition-colors cursor-pointer active:scale-[0.98] ${
                    existing
                      ? 'bg-[#1C1C1C] border-[#FFF21A]/50'
                      : 'bg-[#1B1B1B] border-[#3A3A3A] hover:border-[#A3A3A3]'
                  }`}
                >
                  <div className="w-full flex items-start justify-between gap-2 mb-2.5">
                    <ProductArtwork
                      image={resolveImage(product.id, product.image)}
                      name={product.name}
                      category={product.category}
                      size="md"
                    />
                    <span
                      className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                        existing
                          ? 'bg-[#FFF21A] text-[#171717]'
                          : 'bg-[#303030] text-white'
                      }`}
                    >
                      {existing ? (
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                      ) : (
                        <Plus className="w-4 h-4" />
                      )}
                    </span>
                  </div>
                  <div className="text-sm font-semibold text-white truncate w-full">
                    {product.name}
                  </div>
                  <div className="text-[11px] text-[#A3A3A3] truncate w-full mt-0.5">
                    {existing
                      ? `In list · ${existing.quantity}`
                      : showThanglish
                      ? product.thanglish
                      : product.defaultUnit}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
