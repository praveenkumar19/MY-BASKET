import { CategoryMeta, Product, ProductCategory } from '../types/basket';
import { PRODUCE_PRODUCTS } from './catalog/produce';
import { PANTRY_PRODUCTS } from './catalog/pantry';

export const HERO_PRODUCE_IMAGE = '/src/assets/images/basket_hero_produce_1798443935264.jpg';
export const EMPTY_HISTORY_IMAGE = '/src/assets/images/basket_empty_history_1798443935711.jpg';
export const FRUITS_TRAY_IMAGE = '/src/assets/images/fruits_market_tray_1798443937437.jpg';
export const VEGETABLES_TRAY_IMAGE = '/src/assets/images/vegetables_market_tray_1798443937184.jpg';
export const LEAFY_TRAY_IMAGE = '/src/assets/images/leafy_greens_tray_1798444470217.jpg';
export const DAIRY_TRAY_IMAGE = '/src/assets/images/dairy_market_tray_1798444469559.jpg';
export const SPICES_TRAY_IMAGE = '/src/assets/images/spices_masala_tray_1798444472560.jpg';
export const GROCERY_TRAY_IMAGE = '/src/assets/images/grocery_essentials_tray_1798444474527.jpg';
export const KITCHEN_TRAY_IMAGE = '/src/assets/images/kitchen_meat_tray_1798444474300.jpg';

/**
 * Verified isolated white-background studio product photographs.
 * Ginger uses the user's attached reference photo; the remaining 6 were generated
 * in the exact matching white-background studio style.
 */
export const REAL_PRODUCT_IMAGES: Record<string, string> = {
  // User-provided studio photograph of Ginger (Inji)
  veg_036: '/assets/aistudio/image_f0c1fcf4.png',
  // Matched isolated white-background studio photographs
  veg_001: '/src/assets/images/tomato_studio_white_1798444915848.jpg', // Tomato / Thakkali
  veg_002: '/src/assets/images/onion_studio_white_1798444915581.jpg', // Onion / Vengayam
  veg_035: '/src/assets/images/garlic_studio_white_1798444915874.jpg', // Garlic / Poondu
  spice_003: '/src/assets/images/cardamom_studio_white_1798444912378.jpg', // Green Cardamom / Elakkai
  grocery_003: '/src/assets/images/basmati_rice_studio_white_1798444916706.jpg', // Basmati Rice / Basmati Arisi
  leafy_007: '/src/assets/images/mint_studio_white_1798444916267.jpg', // Mint Leaves / Pudina
};

export const PRODUCTS: Product[] = [...PRODUCE_PRODUCTS, ...PANTRY_PRODUCTS].map((product) => ({
  ...product,
  image: REAL_PRODUCT_IMAGES[product.id] || product.image,
}));

export const CATEGORY_META: CategoryMeta[] = [
  { id: 'Vegetables', shortLabel: 'Vegetables', image: VEGETABLES_TRAY_IMAGE, accent: 'lemon' },
  { id: 'Fruits', shortLabel: 'Fruits', image: FRUITS_TRAY_IMAGE, accent: 'lavender' },
  { id: 'Leafy Vegetables', shortLabel: 'Leafy Greens', image: LEAFY_TRAY_IMAGE, accent: 'lemon' },
  { id: 'Dairy Products', shortLabel: 'Dairy', image: DAIRY_TRAY_IMAGE, accent: 'lavender' },
  { id: 'Spices & Masala', shortLabel: 'Spices', image: SPICES_TRAY_IMAGE, accent: 'lemon' },
  { id: 'Grocery Essentials', shortLabel: 'Grocery', image: GROCERY_TRAY_IMAGE, accent: 'lavender' },
  { id: 'Kitchen Essentials', shortLabel: 'Kitchen', image: KITCHEN_TRAY_IMAGE, accent: 'lemon' },
  { id: 'Meat & Seafood', shortLabel: 'Meat & Fish', image: KITCHEN_TRAY_IMAGE, accent: 'lavender' },
];

export const CATEGORY_SHORT_LABELS: Record<ProductCategory, string> = {
  Fruits: 'Fruits',
  Vegetables: 'Vegetables',
  'Leafy Vegetables': 'Leafy',
  'Dairy Products': 'Dairy',
  'Spices & Masala': 'Spices',
  'Grocery Essentials': 'Grocery',
  'Kitchen Essentials': 'Kitchen',
  'Meat & Seafood': 'Meat & Fish',
};

export const QUICK_ADD_IDS = [
  'veg_001', // Tomato (real white studio photo)
  'veg_002', // Onion (real white studio photo)
  'spice_003', // Green Cardamom (real white studio photo)
  'grocery_003', // Basmati Rice (real white studio photo)
  'leafy_007', // Mint Leaves (real white studio photo)
  'veg_036', // Ginger (user attached photo)
  'veg_035', // Garlic (real white studio photo)
  'dairy_001', // Milk
  'dairy_004', // Curd
  'kitchen_002', // Eggs
  'meat_001', // Chicken
  'leafy_006', // Coriander Leaves
  'leafy_008', // Curry Leaves
  'veg_004', // Potato
];
