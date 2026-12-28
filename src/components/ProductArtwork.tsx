import React, { useEffect, useState } from 'react';
import { ProductCategory } from '../types/basket';

interface ProductArtworkProps {
  image?: string;
  artKey?: string;
  name: string;
  emoji?: string;
  tint?: string;
  category?: ProductCategory;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
  dimmed?: boolean;
}

const SIZE_CLASSES = {
  xs: 'w-8 h-8 rounded-lg',
  sm: 'w-11 h-11 rounded-xl',
  md: 'w-12 h-12 rounded-xl',
  lg: 'w-16 h-16 rounded-2xl',
};

const MONOGRAM_SIZES = {
  xs: 'text-[10px]',
  sm: 'text-xs',
  md: 'text-xs',
  lg: 'text-base',
};

function getInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length >= 2) return (words[0][0] + words[1][0]).toUpperCase();
  return name.slice(0, 2).toUpperCase();
}

export const ProductArtwork: React.FC<ProductArtworkProps> = ({
  image,
  name,
  category = 'Vegetables',
  size = 'md',
  className = '',
  dimmed = false,
}) => {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [image]);

  const showPhoto = Boolean(image && !failed);
  const accentColor =
    category === 'Fruits' ||
    category === 'Dairy Products' ||
    category === 'Grocery Essentials' ||
    category === 'Meat & Seafood'
      ? 'text-[#A66BFF]'
      : 'text-[#FFF21A]';

  if (showPhoto) {
    return (
      <div
        className={`relative shrink-0 overflow-hidden bg-white border border-white/15 transition-opacity duration-200 ${SIZE_CLASSES[size]} ${
          dimmed ? 'opacity-50 grayscale-[35%]' : ''
        } ${className}`}
      >
        <img
          src={image}
          alt={name}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="w-full h-full object-contain p-0.5 select-none"
        />
      </div>
    );
  }

  // Clean neutral typographic fallback (no emojis, no cartoons, no broken icons)
  return (
    <div
      className={`relative shrink-0 flex items-center justify-center overflow-hidden bg-[#2E2E2E] border border-[#444444] transition-opacity duration-200 ${SIZE_CLASSES[size]} ${
        dimmed ? 'opacity-50' : ''
      } ${className}`}
      role="img"
      aria-label={name}
    >
      <span
        className={`font-display font-bold tracking-wide select-none ${MONOGRAM_SIZES[size]} ${accentColor}`}
        aria-hidden="true"
      >
        {getInitials(name)}
      </span>
    </div>
  );
};
