import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Pencil, Plus, Search, X } from 'lucide-react';
import { BasketItem, Product } from '../types/basket';
import { formatProductSubtitle, searchProducts } from '../utils/search';
import { ProductArtwork } from './ProductArtwork';

interface SearchBarProps {
  products: Product[];
  activeItems: BasketItem[];
  onSelectToAdd: (product: Product) => void;
  onEditExisting: (item: BasketItem) => void;
  onOpenCustomModal: (initialName: string) => void;
  resolveImage: (productId: string, fallback?: string) => string | undefined;
  inputRef?: React.RefObject<HTMLInputElement | null>;
  placeholder?: string;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  products,
  activeItems,
  onSelectToAdd,
  onEditExisting,
  onOpenCustomModal,
  resolveImage,
  inputRef,
  placeholder = 'Search fruits, veg, dairy, spices...',
}) => {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const results = useMemo(() => searchProducts(query, products, 12), [query, products]);

  const activeByProductId = useMemo(() => {
    const map = new Map<string, BasketItem>();
    for (const item of activeItems) {
      map.set(item.productId, item);
      map.set(item.name.toLowerCase(), item);
    }
    return map;
  }, [activeItems]);

  useEffect(() => {
    const onPointerDown = (e: MouseEvent | TouchEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('touchstart', onPointerDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('touchstart', onPointerDown);
    };
  }, []);

  const trimmed = query.trim();
  const hasExactMatch = results.some(
    (r) => r.product.name.toLowerCase() === trimmed.toLowerCase()
  );

  const handleClear = () => {
    setQuery('');
    inputRef?.current?.focus();
  };

  const handleChooseProduct = (product: Product) => {
    const existing =
      activeByProductId.get(product.id) || activeByProductId.get(product.name.toLowerCase());
    if (existing) {
      onEditExisting(existing);
    } else {
      onSelectToAdd(product);
    }
    setQuery('');
    setIsOpen(false);
  };

  const handleOpenCustom = () => {
    const val = trimmed ? trimmed.charAt(0).toUpperCase() + trimmed.slice(1) : '';
    onOpenCustomModal(val);
    setQuery('');
    setIsOpen(false);
  };

  return (
    <div ref={containerRef} className="relative z-20">
      <div
        className={`flex items-center gap-2 bg-[#242424] border rounded-2xl px-3.5 h-[52px] transition-colors duration-150 ${
          isOpen && trimmed
            ? 'border-[#FFF21A] ring-2 ring-[#FFF21A]/20'
            : 'border-[#3A3A3A] focus-within:border-[#FFF21A] focus-within:ring-2 focus-within:ring-[#FFF21A]/20'
        }`}
      >
        <Search className="w-5 h-5 text-[#A3A3A3] shrink-0" aria-hidden="true" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              setIsOpen(false);
              (e.target as HTMLInputElement).blur();
            } else if (e.key === 'Enter' && trimmed) {
              e.preventDefault();
              if (results.length > 0) {
                handleChooseProduct(results[0].product);
              } else {
                handleOpenCustom();
              }
            }
          }}
          placeholder={placeholder}
          aria-label="Search groceries in English or Thanglish"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="search"
          className="flex-1 min-w-0 bg-transparent text-[15px] text-white placeholder:text-[#777777] focus:outline-none"
        />
        {query && (
          <button
            type="button"
            onClick={handleClear}
            aria-label="Clear search"
            className="min-w-[40px] min-h-[40px] -mr-2 flex items-center justify-center rounded-xl text-[#A3A3A3] hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {!trimmed && (
        <p className="mt-2 px-1 text-xs text-[#777777] leading-relaxed">
          Try: Thakkali, Vengayam, Elakkai, Basmati Arisi, Pudina, Inji
        </p>
      )}

      {isOpen && trimmed.length > 0 && (
        <div
          role="listbox"
          aria-label="Search suggestions"
          className="mt-2 bg-[#242424] border border-[#3A3A3A] rounded-2xl shadow-2xl shadow-black/50 overflow-hidden animate-fade-up max-h-[60vh] overflow-y-auto"
        >
          {results.length > 0 ? (
            <div className="divide-y divide-[#3A3A3A]/70">
              {results.map(({ product, matchedAlias }) => {
                const existing =
                  activeByProductId.get(product.id) ||
                  activeByProductId.get(product.name.toLowerCase());
                return (
                  <button
                    key={product.id}
                    type="button"
                    role="option"
                    aria-selected={false}
                    onClick={() => handleChooseProduct(product)}
                    className="w-full px-3.5 py-2.5 flex items-center gap-3 text-left hover:bg-[#303030] active:bg-[#303030] transition-colors cursor-pointer min-h-[64px]"
                  >
                    <ProductArtwork
                      image={resolveImage(product.id, product.image)}
                      name={product.name}
                      category={product.category}
                      size="sm"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="text-[15px] font-semibold text-white truncate">
                        {product.name}
                      </div>
                      <div className="text-xs text-[#A3A3A3] truncate mt-0.5">
                        {matchedAlias
                          ? `${matchedAlias} · ${product.category}`
                          : formatProductSubtitle(product)}
                      </div>
                    </div>
                    {existing ? (
                      <span className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#303030] text-[#FFF21A] text-xs font-semibold tabular-nums whitespace-nowrap">
                        {existing.checked ? (
                          <Check className="w-3.5 h-3.5" />
                        ) : (
                          <Pencil className="w-3.5 h-3.5" />
                        )}
                        {existing.quantity}
                      </span>
                    ) : (
                      <span className="shrink-0 h-9 px-3 rounded-xl bg-[#FFF21A] text-[#171717] text-xs font-bold flex items-center gap-1">
                        <Plus className="w-3.5 h-3.5 stroke-[2.8]" />
                        <span>Add</span>
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="px-4 py-5 text-center">
              <p className="text-sm font-medium text-white">
                No match found for "{trimmed}"
              </p>
              <p className="text-xs text-[#A3A3A3] mt-1">
                Create a custom product with your own photo below.
              </p>
            </div>
          )}

          {!hasExactMatch && (
            <div className="border-t border-[#3A3A3A] bg-[#1E1E1E] p-3">
              <button
                type="button"
                onClick={handleOpenCustom}
                className="w-full h-11 rounded-xl bg-[#A66BFF] text-[#171717] font-bold text-sm flex items-center justify-center gap-2 hover:brightness-105 active:scale-[0.98] transition-transform cursor-pointer"
              >
                <Plus className="w-4 h-4 stroke-[2.5]" />
                <span className="truncate">Add "{trimmed}" as custom item</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
