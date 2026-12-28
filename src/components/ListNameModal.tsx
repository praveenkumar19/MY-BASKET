import React, { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { LIST_NAME_SUGGESTIONS } from '../types/basket';

interface ListNameModalProps {
  open: boolean;
  mode: 'create' | 'rename';
  initialName?: string;
  onConfirm: (name: string) => void;
  onClose: () => void;
}

export const ListNameModal: React.FC<ListNameModalProps> = ({
  open,
  mode,
  initialName = 'My Shopping List',
  onConfirm,
  onClose,
}) => {
  const [name, setName] = useState(initialName);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setName(mode === 'create' ? '' : initialName);
      window.setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [open, mode, initialName]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalName = name.trim() || 'My Shopping List';
    onConfirm(finalName);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/75 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={mode === 'create' ? 'Create new shopping list' : 'Rename shopping list'}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="w-full md:max-w-md bg-[#242424] border-t md:border border-[#3A3A3A] rounded-t-3xl md:rounded-3xl p-5 pb-safe animate-sheet-up shadow-2xl shadow-black/60"
      >
        <div className="md:hidden w-10 h-1 bg-[#3A3A3A] rounded-full mx-auto mb-4" aria-hidden="true" />

        <div className="flex items-center justify-between gap-3 mb-4">
          <h3 className="font-display font-bold text-xl text-white">
            {mode === 'create' ? 'Create New List' : 'Rename Shopping List'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="min-w-[44px] min-h-[44px] -mr-2 flex items-center justify-center rounded-xl text-[#A3A3A3] hover:text-white hover:bg-[#303030] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <label htmlFor="list-name-input" className="block text-xs font-medium text-[#A3A3A3] mb-1.5">
          Shopping list name
        </label>
        <input
          ref={inputRef}
          id="list-name-input"
          type="text"
          value={name}
          maxLength={48}
          onChange={(e) => setName(e.target.value)}
          placeholder="My Shopping List"
          className="w-full h-12 px-3.5 rounded-xl bg-[#171717] border border-[#3A3A3A] focus:border-[#FFF21A] focus:ring-2 focus:ring-[#FFF21A]/20 text-[15px] text-white placeholder:text-[#777777] focus:outline-none transition-colors"
        />

        {mode === 'create' && (
          <div className="mt-4">
            <p className="text-xs font-medium text-[#A3A3A3] mb-2">Quick ideas</p>
            <div className="flex flex-wrap gap-1.5">
              {LIST_NAME_SUGGESTIONS.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => setName(suggestion)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                    name === suggestion
                      ? 'bg-[#A66BFF] text-[#171717] border-[#A66BFF]'
                      : 'bg-[#303030] text-[#E5E5E5] border-[#3A3A3A] hover:border-[#A66BFF]'
                  }`}
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="mt-6 flex items-center gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 h-12 rounded-xl bg-[#303030] text-white text-sm font-semibold hover:bg-[#3A3A3A] transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="flex-[1.5] h-12 rounded-xl bg-[#FFF21A] text-[#171717] text-sm font-bold hover:brightness-95 active:scale-[0.98] transition-transform cursor-pointer"
          >
            {mode === 'create' ? 'Create List' : 'Save Name'}
          </button>
        </div>
      </form>
    </div>
  );
};
