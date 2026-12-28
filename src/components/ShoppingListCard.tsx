import React, { useEffect, useRef, useState } from 'react';
import { Copy, MoreVertical, Pencil, Trash2 } from 'lucide-react';
import { ShoppingList } from '../types/basket';
import { formatSessionDate, formatSessionTime } from '../utils/storage';
import { ProductArtwork } from './ProductArtwork';

interface ShoppingListCardProps {
  list: ShoppingList;
  isActive: boolean;
  onOpen: (id: string) => void;
  onRename: (list: ShoppingList) => void;
  onDuplicate: (list: ShoppingList) => void;
  onDelete: (list: ShoppingList) => void;
  resolveImage: (productId: string, fallback?: string) => string | undefined;
}

export const ShoppingListCard: React.FC<ShoppingListCardProps> = ({
  list,
  isActive,
  onOpen,
  onRename,
  onDuplicate,
  onDelete,
  resolveImage,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const total = list.items.length;
  const purchased = list.items.filter((i) => i.checked).length;
  const remaining = Math.max(0, total - purchased);
  const pct = total > 0 ? Math.round((purchased / total) * 100) : 0;

  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (e: MouseEvent | TouchEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('touchstart', onPointerDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('touchstart', onPointerDown);
    };
  }, [menuOpen]);

  return (
    <article
      className={`relative bg-[#242424] border rounded-2xl p-4 flex flex-col justify-between gap-4 transition-colors animate-fade-up ${
        isActive ? 'border-[#FFF21A]/65' : 'border-[#3A3A3A] hover:border-[#555555]'
      }`}
    >
      <div>
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h3 className="font-display font-bold text-lg text-white truncate">
                {list.name}
              </h3>
            </div>
            <p className="text-xs text-[#A3A3A3] mt-0.5 tabular-nums">
              {formatSessionDate(list.createdAt)} · {formatSessionTime(list.createdAt)}
              {isActive && (
                <>
                  {' · '}
                  <span className="text-[#FFF21A] font-medium">Active</span>
                </>
              )}
            </p>
          </div>

          {/* Three-dot menu */}
          <div ref={menuRef} className="relative shrink-0">
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label={`Options for ${list.name}`}
              aria-expanded={menuOpen}
              className="min-w-[40px] min-h-[40px] -mr-1.5 -mt-1 flex items-center justify-center rounded-xl text-[#A3A3A3] hover:text-white hover:bg-[#303030] transition-colors cursor-pointer"
            >
              <MoreVertical className="w-4 h-4" />
            </button>

            {menuOpen && (
              <div
                role="menu"
                className="absolute right-0 top-10 z-30 w-40 bg-[#303030] border border-[#444444] rounded-xl shadow-2xl shadow-black/60 py-1 animate-pop-in"
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    onRename(list);
                  }}
                  className="w-full px-3 py-2.5 text-left text-xs font-medium text-white hover:bg-[#3A3A3A] flex items-center gap-2.5 cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5 text-[#FFF21A]" />
                  <span>Rename</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    onDuplicate(list);
                  }}
                  className="w-full px-3 py-2.5 text-left text-xs font-medium text-white hover:bg-[#3A3A3A] flex items-center gap-2.5 cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5 text-[#A66BFF]" />
                  <span>Duplicate</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    onDelete(list);
                  }}
                  className="w-full px-3 py-2.5 text-left text-xs font-medium text-[#FF8A8A] hover:bg-[#3A3A3A] flex items-center gap-2.5 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Preview Thumbnails */}
        <div className="mt-3.5 flex items-center gap-2 min-h-[44px]">
          {total > 0 ? (
            <>
              <div className="flex items-center gap-1.5 overflow-hidden">
                {list.items.slice(0, 4).map((item) => (
                  <ProductArtwork
                    key={item.id}
                    image={resolveImage(item.productId, item.image)}
                    name={item.name}
                    category={item.category}
                    size="sm"
                    dimmed={item.checked}
                  />
                ))}
              </div>
              {total > 4 && (
                <span className="text-xs font-semibold text-[#A66BFF] tabular-nums pl-1 whitespace-nowrap">
                  +{total - 4}
                </span>
              )}
            </>
          ) : (
            <p className="text-xs text-[#777777]">No products added yet</p>
          )}
        </div>

        {/* Progress Bar */}
        <div className="mt-4">
          <div className="flex items-center justify-between text-xs text-[#A3A3A3] tabular-nums mb-1.5">
            <span>
              {purchased}/{total} purchased
              {remaining > 0 ? ` · ${remaining} left` : ''}
            </span>
            <span className="font-semibold text-[#FFF21A]">{pct}%</span>
          </div>
          <div className="h-2 w-full rounded-full bg-[#303030] overflow-hidden">
            <div
              className="h-full w-full bg-[#FFF21A] rounded-full origin-left transition-transform duration-300"
              style={{ transform: `scaleX(${Math.max(0, Math.min(1, pct / 100))})` }}
            />
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={() => onOpen(list.id)}
        className={`w-full h-11 rounded-xl text-sm font-bold transition-transform active:scale-[0.98] cursor-pointer ${
          isActive
            ? 'bg-[#FFF21A] text-[#171717] hover:brightness-95'
            : 'bg-[#303030] text-white border border-[#3A3A3A] hover:border-[#FFF21A]'
        }`}
      >
        Open List
      </button>
    </article>
  );
};
