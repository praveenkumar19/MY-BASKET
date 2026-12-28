import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Camera, X } from 'lucide-react';
import { getQuantityPresets, ProductCategory, QUANTITY_UNITS } from '../types/basket';
import { compressProductImage } from '../utils/image';
import { ProductArtwork } from './ProductArtwork';

interface QuantitySheetProps {
  open: boolean;
  mode: 'add' | 'edit';
  productId: string;
  name: string;
  thanglish: string;
  category: ProductCategory;
  image?: string;
  initialQuantity: string;
  onConfirm: (quantity: string) => void;
  onUploadProductImage: (productId: string, imageDataUrl: string) => void;
  onClose: () => void;
}

export const QuantitySheet: React.FC<QuantitySheetProps> = ({
  open,
  mode,
  productId,
  name,
  thanglish,
  category,
  image,
  initialQuantity,
  onConfirm,
  onUploadProductImage,
  onClose,
}) => {
  const presets = useMemo(
    () => getQuantityPresets(initialQuantity, category),
    [initialQuantity, category]
  );

  const [selectedQty, setSelectedQty] = useState(initialQuantity || presets[0]);
  const [customAmount, setCustomAmount] = useState('');
  const [customUnit, setCustomUnit] = useState<string>('g');
  const [useCustom, setUseCustom] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadErr, setUploadErr] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setUploadErr(null);
    if (presets.includes(initialQuantity)) {
      setSelectedQty(initialQuantity);
      setUseCustom(false);
      setCustomAmount('');
    } else if (initialQuantity) {
      const match = initialQuantity.trim().match(/^(\d+(?:\.\d+)?)\s*(.+)$/);
      if (match) {
        setCustomAmount(match[1]);
        const unitRaw = match[2].toLowerCase();
        const foundUnit = QUANTITY_UNITS.find(
          (u) => u.toLowerCase() === unitRaw || u.toLowerCase().startsWith(unitRaw.slice(0, 2))
        );
        setCustomUnit(foundUnit || match[2]);
      } else {
        setCustomAmount('');
      }
      setSelectedQty(initialQuantity);
      setUseCustom(true);
    } else {
      setSelectedQty(presets[0]);
      setUseCustom(false);
      setCustomAmount('');
    }
  }, [open, initialQuantity, presets]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const effectiveQuantity = useCustom
    ? customAmount.trim()
      ? `${customAmount.trim()} ${customUnit}`
      : ''
    : selectedQty;
  const canSubmit = effectiveQuantity.length > 0;

  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadErr(null);
    setUploading(true);
    try {
      const dataUrl = await compressProductImage(file, 320);
      onUploadProductImage(productId, dataUrl);
    } catch (err) {
      setUploadErr(err instanceof Error ? err.message : 'Failed to load photo.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    onConfirm(effectiveQuantity);
  };

  const subtitle =
    thanglish && thanglish.toLowerCase() !== name.toLowerCase()
      ? `${thanglish} · ${category}`
      : category;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/75 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`${mode === 'add' ? 'Add' : 'Edit quantity for'} ${name}`}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="w-full md:max-w-md bg-[#242424] border-t md:border border-[#3A3A3A] rounded-t-3xl md:rounded-3xl p-5 pb-safe animate-sheet-up shadow-2xl shadow-black/60"
      >
        <div className="md:hidden w-10 h-1 bg-[#3A3A3A] rounded-full mx-auto mb-4" aria-hidden="true" />

        <div className="flex items-center gap-3.5 mb-5">
          <div className="relative shrink-0">
            <ProductArtwork
              image={image}
              name={name}
              category={category}
              size="lg"
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              aria-label={`Upload photo for ${name}`}
              className="absolute -bottom-1.5 -right-1.5 w-7 h-7 rounded-full bg-[#A66BFF] text-[#171717] border-2 border-[#242424] flex items-center justify-center shadow-md cursor-pointer hover:brightness-105"
            >
              <Camera className="w-3.5 h-3.5" />
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              onChange={handlePhotoChange}
              className="hidden"
            />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-display font-bold text-xl text-white truncate">
              {name}
            </h3>
            <p className="text-xs text-[#A3A3A3] mt-0.5 truncate">{subtitle}</p>
            {uploadErr && <p className="text-[11px] text-[#FF8A8A] mt-0.5">{uploadErr}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close quantity selector"
            className="min-w-[44px] min-h-[44px] -mr-2 flex items-center justify-center rounded-xl text-[#A3A3A3] hover:text-white hover:bg-[#303030] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <label className="block text-xs font-medium text-[#A3A3A3] mb-2.5">
          Quick quantity
        </label>

        <div className="grid grid-cols-4 gap-2 mb-4">
          {presets.map((preset) => {
            const active = !useCustom && selectedQty === preset;
            return (
              <button
                key={preset}
                type="button"
                onClick={() => {
                  setSelectedQty(preset);
                  setUseCustom(false);
                }}
                className={`min-h-[44px] px-1.5 rounded-xl text-xs font-semibold tabular-nums border transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#FFF21A] text-[#171717] border-[#FFF21A]'
                    : 'bg-[#303030] text-white border-[#3A3A3A] hover:border-[#A3A3A3]'
                }`}
              >
                {preset}
              </button>
            );
          })}
        </div>

        <div className="mb-5">
          <label htmlFor="custom-qty-amount" className="block text-xs font-medium text-[#A3A3A3] mb-1.5">
            Or enter custom quantity &amp; unit
          </label>
          <div className="flex items-center gap-2">
            <input
              id="custom-qty-amount"
              type="text"
              inputMode="decimal"
              value={customAmount}
              onFocus={() => setUseCustom(true)}
              onChange={(e) => {
                setCustomAmount(e.target.value);
                setUseCustom(true);
              }}
              placeholder="e.g. 750 or 1.5"
              className={`flex-1 min-w-0 h-12 px-3.5 rounded-xl bg-[#171717] border text-sm text-white placeholder:text-[#777777] focus:outline-none transition-colors tabular-nums ${
                useCustom
                  ? 'border-[#A66BFF] ring-2 ring-[#A66BFF]/25'
                  : 'border-[#3A3A3A] focus:border-[#A66BFF]'
              }`}
            />
            <select
              aria-label="Quantity unit"
              value={customUnit}
              onChange={(e) => {
                setCustomUnit(e.target.value);
                setUseCustom(true);
              }}
              className={`h-12 px-3 rounded-xl bg-[#171717] border text-sm font-medium text-white focus:outline-none transition-colors ${
                useCustom ? 'border-[#A66BFF]' : 'border-[#3A3A3A] focus:border-[#A66BFF]'
              }`}
            >
              {QUANTITY_UNITS.map((unit) => (
                <option key={unit} value={unit}>
                  {unit}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 h-12 rounded-xl bg-[#303030] text-white text-sm font-semibold hover:bg-[#3A3A3A] transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!canSubmit}
            className="flex-[1.6] h-12 rounded-xl bg-[#FFF21A] text-[#171717] text-sm font-bold hover:brightness-95 active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed transition-transform cursor-pointer"
          >
            {mode === 'add' ? 'Add to List' : 'Save Quantity'}
          </button>
        </div>
      </form>
    </div>
  );
};
