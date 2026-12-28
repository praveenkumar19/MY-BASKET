import React, { useMemo, useState } from 'react';
import { Check, Plus, Search, X } from 'lucide-react';
import { CATEGORY_META, CATEGORY_SHORT_LABELS } from '../data/products';
import {
  ALL_CATEGORIES,
  BasketItem,
  Product,
  ProductCategory,
  ShoppingList,
} from '../types/basket';
import { searchProducts } from '../utils/search';
import { ProductArtwork } from '../components/ProductArtwork';

interface CategoriesPageProps {
  products: Product[];
  lists: ShoppingList[];
  currentList: ShoppingList | null;
  onSelectList: (id: string) => void;
  onSelectToAdd: (product: Product) => void;
  onEditExisting: (itemId: string) => void;
  onOpenCustomModal: (initialName: string) => void;
  resolveImage: (productId: string, fallback?: string) => string | undefined;
}

export const CategoriesPage: React.FC<CategoriesPageProps> = ({
  products,
  lists,
  currentList,
  onSelectList,
  onSelectToAdd,
  onEditExisting,
  onOpenCustomModal,
  resolveImage,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory | 'All'>('All');
  const [query, setQuery] = useState('');
  const [brokenBanners, setBrokenBanners] = useState<Record<string, boolean>>({});

  const activeItems = currentList?.items || [];

  const activeByKey = useMemo(() => {
    const map = new Map<string, BasketItem>();
    for (const item of activeItems) {
      map.set(item.productId, item);
      map.set(item.name.toLowerCase(), item);
    }
    return map;
  }, [activeItems]);

  const countsByCategory = useMemo(() => {
    const map = new Map<ProductCategory, number>();
    for (const p of products) map.set(p.category, (map.get(p.category) || 0) + 1);
    return map;
  }, [products]);

  const displayedProducts = useMemo(() => {
    const trimmed = query.trim();
    if (trimmed) {
      return searchProducts(trimmed, products, 120, selectedCategory).map((r) => r.product);
    }
    if (selectedCategory === 'All') return products;
    return products.filter((p) => p.category === selectedCategory);
  }, [query, products, selectedCategory]);

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-6 pt-5 md:pt-8 mb-nav-safe space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-[#A66BFF]">Grocery Catalog</p>
          <h1 className="font-display font-bold text-3xl md:text-4xl tracking-tight text-white mt-1">
            Categories
          </h1>
          <p className="text-sm text-[#A3A3A3] mt-1 tabular-nums">
            {products.length} products across {ALL_CATEGORIES.length} aisles
            {currentList ? ` · adding to ${currentList.name}` : ''}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onOpenCustomModal(query.trim())}
          className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-xl bg-[#A66BFF] text-[#171717] text-xs font-bold hover:brightness-105 cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>Add Custom Item</span>
        </button>
      </div>

      {/* Target list switcher if multiple active lists exist */}
      {lists.length > 1 && (
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
          <span className="text-xs text-[#A3A3A3] shrink-0">Adding to:</span>
          {lists.map((list) => (
            <button
              key={list.id}
              type="button"
              onClick={() => onSelectList(list.id)}
              className={`shrink-0 h-8 px-3 rounded-lg text-xs font-semibold border cursor-pointer whitespace-nowrap ${
                currentList?.id === list.id
                  ? 'bg-[#FFF21A] text-[#171717] border-[#FFF21A]'
                  : 'bg-[#242424] text-[#A3A3A3] border-[#3A3A3A] hover:text-white'
              }`}
            >
              {list.name}
            </button>
          ))}
        </div>
      )}

      {/* Search Bar */}
      <div className="sticky top-[52px] md:static z-20 -mx-4 px-4 py-2 md:m-0 md:p-0 bg-[#171717]/95 md:bg-transparent backdrop-blur-md md:backdrop-blur-none">
        <div className="flex items-center gap-2 bg-[#242424] border border-[#3A3A3A] focus-within:border-[#FFF21A] rounded-2xl px-3.5 h-[50px] transition-colors">
          <Search className="w-5 h-5 text-[#A3A3A3] shrink-0" aria-hidden="true" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search any category in English or Thanglish..."
            className="flex-1 min-w-0 bg-transparent text-[15px] text-white placeholder:text-[#777777] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="p-1.5 text-[#A3A3A3] hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Category Photographic Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {CATEGORY_META.map((cat) => {
          const isSelected = selectedCategory === cat.id;
          const count = countsByCategory.get(cat.id) || 0;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() =>
                setSelectedCategory((prev) => (prev === cat.id ? 'All' : cat.id))
              }
              className={`group relative h-24 rounded-2xl overflow-hidden border text-left cursor-pointer active:scale-[0.98] transition-all ${
                isSelected
                  ? 'border-[#FFF21A] ring-2 ring-[#FFF21A]/30'
                  : 'border-[#3A3A3A] hover:border-[#A3A3A3]'
              }`}
            >
              {cat.image && !brokenBanners[cat.id] && (
                <img
                  src={cat.image}
                  alt={cat.id}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  onError={() =>
                    setBrokenBanners((prev) => ({ ...prev, [cat.id]: true }))
                  }
                  className="absolute inset-0 w-full h-full object-cover opacity-75 group-hover:scale-105 transition-transform duration-300"
                />
              )}
              <div
                className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/48 to-black/18"
                aria-hidden="true"
              />
              <div className="relative h-full p-3 flex flex-col justify-end">
                <div className="font-display font-bold text-sm text-white truncate">
                  {cat.shortLabel}
                </div>
                <div className="text-[11px] text-[#E5E5E5] tabular-nums">
                  {count} items
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Active filter chips */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
        <button
          type="button"
          onClick={() => setSelectedCategory('All')}
          className={`shrink-0 h-9 px-3 rounded-xl text-xs font-semibold border cursor-pointer whitespace-nowrap tabular-nums ${
            selectedCategory === 'All'
              ? 'bg-[#FFF21A] text-[#171717] border-[#FFF21A]'
              : 'bg-[#242424] text-[#A3A3A3] border-[#3A3A3A] hover:text-white'
          }`}
        >
          All ({products.length})
        </button>
        {ALL_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`shrink-0 h-9 px-3 rounded-xl text-xs font-semibold border cursor-pointer whitespace-nowrap tabular-nums ${
              selectedCategory === cat
                ? 'bg-[#A66BFF] text-[#171717] border-[#A66BFF]'
                : 'bg-[#242424] text-[#A3A3A3] border-[#3A3A3A] hover:text-white'
            }`}
          >
            {CATEGORY_SHORT_LABELS[cat]}
          </button>
        ))}
      </div>

      {/* Product Grid */}
      {displayedProducts.length === 0 ? (
        <div className="py-14 text-center bg-[#242424] border border-[#3A3A3A] rounded-2xl">
          <p className="text-sm font-semibold text-white">No products match "{query}"</p>
          <button
            type="button"
            onClick={() => onOpenCustomModal(query.trim())}
            className="mt-4 h-10 px-4 rounded-xl bg-[#A66BFF] text-[#171717] text-xs font-bold cursor-pointer"
          >
            Add as Custom Product
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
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
                  existing ? onEditExisting(existing.id) : onSelectToAdd(product)
                }
                className={`p-3 rounded-2xl border text-left flex flex-col gap-2.5 transition-colors cursor-pointer active:scale-[0.98] ${
                  existing
                    ? 'bg-[#1D1D1D] border-[#FFF21A]/60'
                    : 'bg-[#242424] border-[#3A3A3A] hover:border-[#A3A3A3]'
                }`}
              >
                <div className="w-full flex items-start justify-between gap-2">
                  <ProductArtwork
                    image={resolveImage(product.id, product.image)}
                    name={product.name}
                    category={product.category}
                    size="lg"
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
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-white truncate">
                    {product.name}
                  </div>
                  <div className="text-[11px] text-[#A3A3A3] truncate mt-0.5">
                    {existing
                      ? `In list · ${existing.quantity}`
                      : showThanglish
                      ? product.thanglish
                      : product.defaultUnit}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
