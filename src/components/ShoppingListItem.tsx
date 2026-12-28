import React from 'react';
import { Check, Pencil, Trash2 } from 'lucide-react';
import { BasketItem } from '../types/basket';
import { ProductArtwork } from './ProductArtwork';

interface ShoppingListItemProps {
  item: BasketItem;
  image?: string;
  onToggle: (id: string) => void;
  onEdit: (item: BasketItem) => void;
  onDelete: (id: string) => void;
}

export const ShoppingListItem: React.FC<ShoppingListItemProps> = ({
  item,
  image,
  onToggle,
  onEdit,
  onDelete,
}) => {
  const showThanglish =
    item.thanglish && item.thanglish.toLowerCase() !== item.name.toLowerCase();

  return (
    <div
      className={`group flex items-center gap-2.5 px-2.5 py-2.5 rounded-2xl border transition-colors duration-200 animate-fade-up ${
        item.checked
          ? 'bg-[#1F1F1F] border-[#303030]'
          : 'bg-[#242424] border-[#3A3A3A]'
      }`}
    >
      <button
        type="button"
        onClick={() => onToggle(item.id)}
        role="checkbox"
        aria-checked={item.checked}
        aria-label={`Mark ${item.name} as ${item.checked ? 'not purchased' : 'purchased'}`}
        className="min-w-[44px] min-h-[44px] flex items-center justify-center shrink-0 rounded-xl cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFF21A]"
      >
        <span
          className={`w-7 h-7 rounded-lg flex items-center justify-center border-2 transition-colors duration-150 ${
            item.checked
              ? 'bg-[#FFF21A] border-[#FFF21A] text-[#171717] animate-check-bounce'
              : 'bg-transparent border-[#777777] group-hover:border-[#FFF21A]'
          }`}
        >
          {item.checked && <Check className="w-4 h-4 stroke-[3.2]" />}
        </span>
      </button>

      <ProductArtwork
        image={image || item.image}
        name={item.name}
        category={item.category}
        size="md"
        dimmed={item.checked}
      />

      <button
        type="button"
        onClick={() => onToggle(item.id)}
        className="flex-1 min-w-0 text-left py-1 cursor-pointer focus-visible:outline-none"
      >
        <div
          className={`text-[15px] font-semibold truncate transition-colors ${
            item.checked ? 'line-through text-[#777777]' : 'text-white'
          }`}
        >
          {item.name}
        </div>
        <div className="text-xs text-[#A3A3A3] truncate mt-0.5 flex items-center gap-1.5">
          <span className="truncate">
            {showThanglish ? `${item.thanglish} · ${item.category}` : item.category}
          </span>
          {item.checked && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-[#FFF21A] shrink-0">Purchased</span>
            </>
          )}
        </div>
      </button>

      <button
        type="button"
        onClick={() => onEdit(item)}
        aria-label={`Edit quantity for ${item.name}, currently ${item.quantity}`}
        className="shrink-0 min-h-[40px] px-2.5 rounded-xl bg-[#303030] border border-[#3A3A3A] hover:border-[#A66BFF] text-xs font-semibold text-white tabular-nums flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
      >
        <span>{item.quantity}</span>
        <Pencil className="w-3 h-3 text-[#A3A3A3]" aria-hidden="true" />
      </button>

      <button
        type="button"
        onClick={() => onDelete(item.id)}
        aria-label={`Remove ${item.name} from list`}
        className="shrink-0 min-w-[40px] min-h-[44px] -mr-1 flex items-center justify-center rounded-xl text-[#777777] hover:text-[#FF8A8A] hover:bg-[#303030] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFF21A]"
      >
        <Trash2 className="w-4 h-4" />
      </button>
    </div>
  );
};
