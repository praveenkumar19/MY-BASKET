export type ProductCategory =
  | 'Fruits'
  | 'Vegetables'
  | 'Leafy Vegetables'
  | 'Dairy Products'
  | 'Spices & Masala'
  | 'Grocery Essentials'
  | 'Kitchen Essentials'
  | 'Meat & Seafood';

export const ALL_CATEGORIES: ProductCategory[] = [
  'Fruits',
  'Vegetables',
  'Leafy Vegetables',
  'Dairy Products',
  'Spices & Masala',
  'Grocery Essentials',
  'Kitchen Essentials',
  'Meat & Seafood',
];

export interface CategoryMeta {
  id: ProductCategory;
  shortLabel: string;
  image?: string;
  accent: 'lemon' | 'lavender';
}

export type AppTab = 'home' | 'lists' | 'categories' | 'history' | 'settings';

export interface Product {
  id: string;
  name: string;
  thanglish: string;
  aliases: string[];
  category: ProductCategory;
  defaultUnit: string;
  image?: string;
  emoji?: string;
  artKey?: string;
  tint: string;
  isCustom?: boolean;
}

export interface BasketItem {
  id: string;
  productId: string;
  name: string;
  thanglish: string;
  category: ProductCategory;
  quantity: string;
  image?: string;
  emoji?: string;
  artKey?: string;
  tint: string;
  checked: boolean;
  addedAt: string;
  isCustom?: boolean;
}

export interface ShoppingList {
  id: string;
  name: string;
  createdAt: string; // ISO string
  updatedAt: string; // ISO string
  items: BasketItem[];
}

export interface HistoryItemSnapshot {
  productId: string;
  name: string;
  thanglish: string;
  category: ProductCategory;
  quantity: string;
  image?: string;
  emoji?: string;
  artKey?: string;
  tint: string;
  isCustom?: boolean;
}

export interface HistorySession {
  id: string;
  listName: string;
  sessionNumber: number;
  completedAt: string; // ISO string
  totalItems: number;
  items: HistoryItemSnapshot[];
  status: 'Completed';
}

export interface SearchResult {
  product: Product;
  matchedAlias: string | null;
  score: number;
}

export const LIST_NAME_SUGGESTIONS = [
  'Biriyani Items',
  'Monthly Groceries',
  'Vegetable Shopping',
  'Chicken Curry Items',
  'Weekly Shopping',
  'Birthday Party Items',
  'Home Essentials',
] as const;

export const QUANTITY_UNITS = [
  'g',
  'kg',
  'ml',
  'litres',
  'pieces',
  'packets',
  'dozen',
  'bottles',
  'boxes',
  'bunch',
] as const;

export function getQuantityPresets(defaultUnit: string, category: ProductCategory): string[] {
  const lower = defaultUnit.toLowerCase();

  if (lower.includes('ml') || lower.includes('litre') || lower.includes('bottle')) {
    if (category === 'Dairy Products') {
      return ['250 ml', '500 ml', '1 litre', '2 litres', '1 packet', '2 packets', '1 bottle', '2 bottles'];
    }
    return ['100 ml', '250 ml', '500 ml', '1 litre', '2 litres', '1 bottle', '2 bottles', '1 packet'];
  }

  if (lower.includes('bunch')) {
    return ['1 bunch', '2 bunches', '3 bunches', '100 g', '250 g', '500 g', '1 packet', '1 piece'];
  }

  if (lower.includes('dozen')) {
    return ['6 pieces', '1 dozen', '2 dozen', '1 packet', '1 box', '250 g', '500 g', '1 kg'];
  }

  if (lower.includes('box') || lower.includes('packet')) {
    return ['1 packet', '2 packets', '1 box', '2 boxes', '100 g', '250 g', '500 g', '1 kg'];
  }

  if (category === 'Spices & Masala') {
    return ['25 g', '50 g', '100 g', '200 g', '250 g', '500 g', '1 packet', '1 bottle'];
  }

  if (category === 'Grocery Essentials') {
    return ['250 g', '500 g', '1 kg', '2 kg', '5 kg', '10 kg', '1 packet', '1 bottle'];
  }

  if (category === 'Meat & Seafood') {
    return ['250 g', '500 g', '750 g', '1 kg', '1.5 kg', '2 kg', '1 piece', '1 packet'];
  }

  return ['250 g', '500 g', '1 kg', '2 kg', '5 kg', '1 dozen', '2 pieces', '1 piece'];
}

export function normalizeLegacyCategory(raw: string | undefined): ProductCategory {
  if (!raw) return 'Vegetables';
  if ((ALL_CATEGORIES as string[]).includes(raw)) return raw as ProductCategory;
  const lower = raw.toLowerCase();
  if (lower === 'fruit' || lower === 'fruits') return 'Fruits';
  if (lower === 'vegetable' || lower === 'vegetables') return 'Vegetables';
  if (lower.includes('leafy') || lower.includes('green')) return 'Leafy Vegetables';
  if (lower.includes('dairy')) return 'Dairy Products';
  if (lower.includes('spice') || lower.includes('masala')) return 'Spices & Masala';
  if (lower.includes('grocery')) return 'Grocery Essentials';
  if (lower.includes('kitchen')) return 'Kitchen Essentials';
  if (lower.includes('meat') || lower.includes('seafood') || lower.includes('fish')) return 'Meat & Seafood';
  return 'Vegetables';
}
