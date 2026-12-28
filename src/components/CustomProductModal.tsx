import React, { useEffect, useRef, useState } from 'react';
import { Camera, Trash2, X } from 'lucide-react';
import { ALL_CATEGORIES, ProductCategory, QUANTITY_UNITS } from '../types/basket';
import { compressProductImage } from '../utils/image';

interface CustomProductPayload {
  name: string;
  thanglish: string;
  category: ProductCategory;
  quantity: string;
  image?: string;
}

interface CustomProductModalProps {
  open: boolean;
  initialName?: string;
  onSave: (payload: CustomProductPayload) => void;
  onClose: () => void;
}

export const CustomProductModal: React.FC<CustomProductModalProps> = ({
  open,
  initialName = '',
  onSave,
  onClose,
}) => {
  const [name, setName] = useState(initialName);
  const [thanglish, setThanglish] = useState('');
  const [category, setCategory] = useState<ProductCategory>('Grocery Essentials');
  const [amount, setAmount] = useState('1');
  const [unit, setUnit] = useState<string>('kg');
  const [image, setImage] = useState<string | undefined>(undefined);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setName(initialName);
      setThanglish('');
      setCategory('Grocery Essentials');
      setAmount('1');
      setUnit('kg');
      setImage(undefined);
      setUploadError(null);
      setUploading(false);
    }
  }, [open, initialName]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    setUploading(true);
    try {
      const compressed = await compressProductImage(file, 320);
      setImage(compressed);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Failed to process image.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanAmt = amount.trim();
    if (!cleanName || !cleanAmt) return;

    onSave({
      name: cleanName.charAt(0).toUpperCase() + cleanName.slice(1),
      thanglish: thanglish.trim() || cleanName.charAt(0).toUpperCase() + cleanName.slice(1),
      category,
      quantity: `${cleanAmt} ${unit}`,
      image,
    });
  };

  const canSave = Boolean(name.trim() && amount.trim());

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/75 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Add custom product"
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="w-full md:max-w-md max-h-[90vh] overflow-y-auto bg-[#242424] border-t md:border border-[#3A3A3A] rounded-t-3xl md:rounded-3xl p-5 pb-safe animate-sheet-up shadow-2xl shadow-black/60"
      >
        <div className="md:hidden w-10 h-1 bg-[#3A3A3A] rounded-full mx-auto mb-4" aria-hidden="true" />

        <div className="flex items-center justify-between gap-3 mb-4">
          <h3 className="font-display font-bold text-xl text-white">Add Custom Product</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close custom product form"
            className="min-w-[44px] min-h-[44px] -mr-2 flex items-center justify-center rounded-xl text-[#A3A3A3] hover:text-white hover:bg-[#303030] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Real Product Photo Upload */}
        <div className="flex items-center gap-4 mb-5 p-3 rounded-2xl bg-[#171717] border border-[#3A3A3A]">
          <div className="w-16 h-16 rounded-2xl bg-white border border-white/15 shrink-0 flex items-center justify-center overflow-hidden">
            {image ? (
              <img src={image} alt={name || 'Product preview'} className="w-full h-full object-contain p-1" />
            ) : (
              <Camera className="w-6 h-6 text-[#777777]" aria-hidden="true" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-semibold text-white">Product Photo</div>
            <p className="text-xs text-[#A3A3A3] mt-0.5">
              Upload a real photo (auto-compressed WebP).
            </p>
            <div className="mt-2 flex items-center gap-2">
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                disabled={uploading}
                className="h-9 px-3 rounded-lg bg-[#A66BFF] text-[#171717] text-xs font-bold cursor-pointer disabled:opacity-50"
              >
                {uploading ? 'Processing...' : image ? 'Change Photo' : 'Upload Photo'}
              </button>
              {image && (
                <button
                  type="button"
                  onClick={() => setImage(undefined)}
                  aria-label="Remove uploaded photo"
                  className="h-9 w-9 rounded-lg bg-[#303030] text-[#A3A3A3] hover:text-[#FF6B6B] flex items-center justify-center cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
            {uploadError && <p className="text-xs text-[#FF6B6B] mt-1.5">{uploadError}</p>}
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>

        <div className="space-y-3.5">
          <div>
            <label htmlFor="cp-name" className="block text-xs font-medium text-[#A3A3A3] mb-1">
              Product name *
            </label>
            <input
              id="cp-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Seeraga Samba Rice"
              className="w-full h-11 px-3.5 rounded-xl bg-[#171717] border border-[#3A3A3A] focus:border-[#FFF21A] text-sm text-white placeholder:text-[#777777] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="cp-thanglish" className="block text-xs font-medium text-[#A3A3A3] mb-1">
              Thanglish name (optional)
            </label>
            <input
              id="cp-thanglish"
              type="text"
              value={thanglish}
              onChange={(e) => setThanglish(e.target.value)}
              placeholder="e.g. Seeraga Samba Arisi"
              className="w-full h-11 px-3.5 rounded-xl bg-[#171717] border border-[#3A3A3A] focus:border-[#A66BFF] text-sm text-white placeholder:text-[#777777] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="cp-category" className="block text-xs font-medium text-[#A3A3A3] mb-1">
              Category
            </label>
            <select
              id="cp-category"
              value={category}
              onChange={(e) => setCategory(e.target.value as ProductCategory)}
              className="w-full h-11 px-3 rounded-xl bg-[#171717] border border-[#3A3A3A] focus:border-[#FFF21A] text-sm text-white focus:outline-none"
            >
              {ALL_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="cp-qty" className="block text-xs font-medium text-[#A3A3A3] mb-1">
              Quantity &amp; unit
            </label>
            <div className="flex items-center gap-2">
              <input
                id="cp-qty"
                type="text"
                inputMode="decimal"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="1"
                className="flex-1 min-w-0 h-11 px-3.5 rounded-xl bg-[#171717] border border-[#3A3A3A] focus:border-[#FFF21A] text-sm text-white tabular-nums focus:outline-none"
              />
              <select
                aria-label="Unit"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className="h-11 px-3 rounded-xl bg-[#171717] border border-[#3A3A3A] focus:border-[#FFF21A] text-sm font-medium text-white focus:outline-none"
              >
                {QUANTITY_UNITS.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="mt-6 flex items-center gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 h-12 rounded-xl bg-[#303030] text-white text-sm font-semibold hover:bg-[#3A3A3A] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!canSave}
            className="flex-[1.5] h-12 rounded-xl bg-[#FFF21A] text-[#171717] text-sm font-bold hover:brightness-95 active:scale-[0.98] disabled:opacity-40 cursor-pointer"
          >
            Add to List
          </button>
        </div>
      </form>
    </div>
  );
};
