import {
  BasketItem,
  HistoryItemSnapshot,
  HistorySession,
  normalizeLegacyCategory,
  Product,
  ShoppingList,
} from '../types/basket';

const KEYS = {
  LISTS: 'my_basket_lists_v2',
  CURRENT_LIST_ID: 'my_basket_current_list_id_v2',
  PRODUCT_IMAGES: 'my_basket_product_images_v1',
  LEGACY_ACTIVE_LIST: 'my_basket_active_items_v1',
  HISTORY: 'my_basket_history_v1',
  CUSTOM_PRODUCTS: 'my_basket_custom_products_v1',
  SESSION_COUNTER: 'my_basket_session_counter_v1',
} as const;

export interface SaveResult {
  ok: boolean;
  error?: string;
}

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite(key: string, value: unknown): SaveResult {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return { ok: true };
  } catch {
    return {
      ok: false,
      error: 'Browser storage is full. Try removing old photos or history.',
    };
  }
}

function migrateBasketItem(raw: unknown): BasketItem | null {
  if (!raw || typeof raw !== 'object') return null;
  const x = raw as Record<string, unknown>;
  if (
    typeof x.id !== 'string' ||
    typeof x.productId !== 'string' ||
    typeof x.name !== 'string' ||
    typeof x.quantity !== 'string' ||
    typeof x.checked !== 'boolean'
  ) {
    return null;
  }

  return {
    id: x.id,
    productId: x.productId,
    name: x.name,
    thanglish:
      typeof x.thanglish === 'string'
        ? x.thanglish
        : typeof x.tamilName === 'string'
        ? x.tamilName
        : x.name,
    category: normalizeLegacyCategory(typeof x.category === 'string' ? x.category : undefined),
    quantity: x.quantity,
    image: typeof x.image === 'string' ? x.image : undefined,
    emoji: typeof x.emoji === 'string' ? x.emoji : undefined,
    artKey: typeof x.artKey === 'string' ? x.artKey : undefined,
    tint: typeof x.tint === 'string' ? x.tint : '#2B2B2B',
    checked: x.checked,
    addedAt: typeof x.addedAt === 'string' ? x.addedAt : new Date().toISOString(),
    isCustom: Boolean(x.isCustom),
  };
}

function migrateShoppingList(raw: unknown): ShoppingList | null {
  if (!raw || typeof raw !== 'object') return null;
  const l = raw as Record<string, unknown>;
  if (typeof l.id !== 'string' || typeof l.name !== 'string' || !Array.isArray(l.items)) {
    return null;
  }
  const items = l.items.map(migrateBasketItem).filter((i): i is BasketItem => Boolean(i));
  const now = new Date().toISOString();
  return {
    id: l.id,
    name: l.name.trim() || 'My Shopping List',
    createdAt: typeof l.createdAt === 'string' ? l.createdAt : now,
    updatedAt: typeof l.updatedAt === 'string' ? l.updatedAt : now,
    items,
  };
}

function migrateSnapshot(raw: unknown): HistoryItemSnapshot | null {
  if (!raw || typeof raw !== 'object') return null;
  const x = raw as Record<string, unknown>;
  if (typeof x.name !== 'string' || typeof x.quantity !== 'string') return null;
  return {
    productId: typeof x.productId === 'string' ? x.productId : x.name.toLowerCase(),
    name: x.name,
    thanglish:
      typeof x.thanglish === 'string'
        ? x.thanglish
        : typeof x.tamilName === 'string'
        ? x.tamilName
        : x.name,
    category: normalizeLegacyCategory(typeof x.category === 'string' ? x.category : undefined),
    quantity: x.quantity,
    image: typeof x.image === 'string' ? x.image : undefined,
    emoji: typeof x.emoji === 'string' ? x.emoji : undefined,
    artKey: typeof x.artKey === 'string' ? x.artKey : undefined,
    tint: typeof x.tint === 'string' ? x.tint : '#2B2B2B',
    isCustom: Boolean(x.isCustom),
  };
}

function migrateHistorySession(raw: unknown): HistorySession | null {
  if (!raw || typeof raw !== 'object') return null;
  const s = raw as Record<string, unknown>;
  if (typeof s.id !== 'string' || typeof s.completedAt !== 'string' || !Array.isArray(s.items)) {
    return null;
  }
  const items = s.items.map(migrateSnapshot).filter((i): i is HistoryItemSnapshot => Boolean(i));
  if (items.length === 0) return null;
  const num = typeof s.sessionNumber === 'number' ? s.sessionNumber : 1;
  return {
    id: s.id,
    listName:
      typeof s.listName === 'string' && s.listName.trim()
        ? s.listName.trim()
        : `Shopping Session ${String(num).padStart(2, '0')}`,
    sessionNumber: num,
    completedAt: s.completedAt,
    totalItems: items.length,
    items,
    status: 'Completed',
  };
}

function migrateCustomProduct(raw: unknown): Product | null {
  if (!raw || typeof raw !== 'object') return null;
  const p = raw as Record<string, unknown>;
  if (typeof p.id !== 'string' || typeof p.name !== 'string') return null;
  return {
    id: p.id,
    name: p.name,
    thanglish:
      typeof p.thanglish === 'string'
        ? p.thanglish
        : typeof p.tamilName === 'string'
        ? p.tamilName
        : p.name,
    aliases: Array.isArray(p.aliases) ? (p.aliases as string[]) : [p.name.toLowerCase()],
    category: normalizeLegacyCategory(typeof p.category === 'string' ? p.category : undefined),
    defaultUnit:
      typeof p.defaultUnit === 'string'
        ? p.defaultUnit
        : typeof p.defaultQty === 'string'
        ? p.defaultQty
        : '500 g',
    image: typeof p.image === 'string' ? p.image : undefined,
    tint: typeof p.tint === 'string' ? p.tint : '#2B2B2B',
    isCustom: true,
  };
}

export function createNewShoppingList(name = 'My Shopping List', items: BasketItem[] = []): ShoppingList {
  const now = new Date().toISOString();
  return {
    id: `list-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    name: name.trim() || 'My Shopping List',
    createdAt: now,
    updatedAt: now,
    items,
  };
}

export function loadShoppingLists(): ShoppingList[] {
  const v2 = safeRead<unknown[] | null>(KEYS.LISTS, null);
  if (Array.isArray(v2)) {
    const valid = v2.map(migrateShoppingList).filter((l): l is ShoppingList => Boolean(l));
    if (valid.length > 0) return valid;
  }

  // Seamless migration from single v1 active list
  const legacyItemsRaw = safeRead<unknown[]>(KEYS.LEGACY_ACTIVE_LIST, []);
  const legacyItems = Array.isArray(legacyItemsRaw)
    ? legacyItemsRaw.map(migrateBasketItem).filter((i): i is BasketItem => Boolean(i))
    : [];

  const initialList = createNewShoppingList('My Shopping List', legacyItems);
  return [initialList];
}

export function saveShoppingLists(lists: ShoppingList[]): SaveResult {
  return safeWrite(KEYS.LISTS, lists);
}

export function loadCurrentListId(lists: ShoppingList[]): string {
  const saved = safeRead<string | null>(KEYS.CURRENT_LIST_ID, null);
  if (saved && lists.some((l) => l.id === saved)) return saved;
  return lists[0]?.id || '';
}

export function saveCurrentListId(id: string): void {
  safeWrite(KEYS.CURRENT_LIST_ID, id);
}

export function loadProductImages(): Record<string, string> {
  const data = safeRead<Record<string, unknown>>(KEYS.PRODUCT_IMAGES, {});
  if (!data || typeof data !== 'object') return {};
  const result: Record<string, string> = {};
  for (const [k, v] of Object.entries(data)) {
    if (typeof v === 'string') result[k] = v;
  }
  return result;
}

export function saveProductImages(map: Record<string, string>): SaveResult {
  return safeWrite(KEYS.PRODUCT_IMAGES, map);
}

export function loadHistory(): HistorySession[] {
  const data = safeRead<unknown[]>(KEYS.HISTORY, []);
  if (!Array.isArray(data)) return [];
  return data
    .map(migrateHistorySession)
    .filter((s): s is HistorySession => Boolean(s))
    .sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime());
}

export function saveHistory(sessions: HistorySession[]): SaveResult {
  return safeWrite(KEYS.HISTORY, sessions);
}

export function loadCustomProducts(): Product[] {
  const data = safeRead<unknown[]>(KEYS.CUSTOM_PRODUCTS, []);
  if (!Array.isArray(data)) return [];
  return data.map(migrateCustomProduct).filter((p): p is Product => Boolean(p));
}

export function saveCustomProducts(products: Product[]): SaveResult {
  return safeWrite(KEYS.CUSTOM_PRODUCTS, products);
}

export function getNextSessionNumber(existingHistory: HistorySession[]): number {
  const stored = safeRead<number>(KEYS.SESSION_COUNTER, 0);
  const maxExisting = existingHistory.reduce(
    (max, s) => Math.max(max, typeof s.sessionNumber === 'number' ? s.sessionNumber : 0),
    0
  );
  const next = Math.max(typeof stored === 'number' ? stored : 0, maxExisting) + 1;
  safeWrite(KEYS.SESSION_COUNTER, next);
  return next;
}

export function createHistorySessionFromList(
  list: ShoppingList,
  existingHistory: HistorySession[]
): HistorySession {
  const snapshots: HistoryItemSnapshot[] = list.items.map((item) => ({
    productId: item.productId,
    name: item.name,
    thanglish: item.thanglish,
    category: item.category,
    quantity: item.quantity,
    image: item.image,
    emoji: item.emoji,
    artKey: item.artKey,
    tint: item.tint,
    isCustom: item.isCustom,
  }));

  const sessionNumber = getNextSessionNumber(existingHistory);

  return {
    id: `session-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    listName: list.name.trim() || `Shopping Session ${String(sessionNumber).padStart(2, '0')}`,
    sessionNumber,
    completedAt: new Date().toISOString(),
    totalItems: snapshots.length,
    items: snapshots,
    status: 'Completed',
  };
}

export function clearAllStorage(): void {
  try {
    Object.values(KEYS).forEach((k) => window.localStorage.removeItem(k));
  } catch {
    // ignore storage errors
  }
}

export function getStorageSizeLabel(): string {
  try {
    let bytes = 0;
    Object.values(KEYS).forEach((k) => {
      const val = window.localStorage.getItem(k);
      if (val) bytes += val.length * 2;
    });
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  } catch {
    return '0 B';
  }
}

export function formatSessionDate(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return iso;
  }
}

export function formatSessionTime(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

export function formatSessionTitle(num: number): string {
  return `Shopping Session ${String(num).padStart(2, '0')}`;
}
