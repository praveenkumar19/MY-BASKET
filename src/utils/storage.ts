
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

// Safely read browser storage
function safeRead<T>(key: string, fallback: T): T {
  try {
    if (typeof window === 'undefined') {
      return fallback;
    }

    const raw = window.localStorage.getItem(key);

    if (!raw) return fallback;

    return JSON.parse(raw) as T;
  } catch (error) {
    console.warn(`Unable to read storage: ${key}`, error);
    return fallback;
  }
}

// Safely write browser storage
function safeWrite(
  key: string,
  value: unknown
): SaveResult {
  try {
    if (typeof window === 'undefined') {
      return {
        ok: false,
        error: 'Browser storage is unavailable.',
      };
    }

    window.localStorage.setItem(
      key,
      JSON.stringify(value)
    );

    return { ok: true };
  } catch (error) {
    console.warn(`Unable to save storage: ${key}`, error);

    const isQuotaError =
      error instanceof DOMException &&
      (
        error.name === 'QuotaExceededError' ||
        error.name === 'NS_ERROR_DOM_QUOTA_REACHED'
      );

    return {
      ok: false,
      error: isQuotaError
        ? 'Browser storage is full. Try removing old photos or history.'
        : 'Unable to save data. Browser storage may be unavailable.',
    };
  }
}

// Validate saved objects
function isRecord(
  value: unknown
): value is Record<string, unknown> {
  return (
    value !== null &&
    typeof value === 'object' &&
    !Array.isArray(value)
  );
}

// Validate saved dates
function validDate(
  value: unknown,
  fallback = new Date().toISOString()
): string {
  if (
    typeof value === 'string' &&
    Number.isFinite(new Date(value).getTime())
  ) {
    return value;
  }

  return fallback;
}

// Validate session numbers
function validSessionNumber(
  value: unknown,
  fallback = 1
): number {
  return (
    typeof value === 'number' &&
    Number.isSafeInteger(value) &&
    value >= 0
  )
    ? value
    : fallback;
}

// Migrate existing basket items
function migrateBasketItem(
  raw: unknown
): BasketItem | null {
  if (!isRecord(raw)) return null;

  const x = raw;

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

    category: normalizeLegacyCategory(
      typeof x.category === 'string'
        ? x.category
        : undefined
    ),

    quantity: x.quantity,

    image:
      typeof x.image === 'string'
        ? x.image
        : undefined,

    emoji:
      typeof x.emoji === 'string'
        ? x.emoji
        : undefined,

    artKey:
      typeof x.artKey === 'string'
        ? x.artKey
        : undefined,

    tint:
      typeof x.tint === 'string'
        ? x.tint
        : '#2B2B2B',

    checked: x.checked,
    addedAt: validDate(x.addedAt),
    isCustom: Boolean(x.isCustom),
  };
}

// Migrate existing shopping lists
function migrateShoppingList(
  raw: unknown
): ShoppingList | null {
  if (!isRecord(raw)) return null;

  const l = raw;

  if (
    typeof l.id !== 'string' ||
    typeof l.name !== 'string' ||
    !Array.isArray(l.items)
  ) {
    return null;
  }

  const items = l.items
    .map(migrateBasketItem)
    .filter(
      (item): item is BasketItem =>
        item !== null
    );

  const now = new Date().toISOString();

  return {
    id: l.id,
    name: l.name.trim() || 'My Shopping List',
    createdAt: validDate(l.createdAt, now),
    updatedAt: validDate(l.updatedAt, now),
    items,
  };
}

// Migrate shopping history items
function migrateSnapshot(
  raw: unknown
): HistoryItemSnapshot | null {
  if (!isRecord(raw)) return null;

  const x = raw;

  if (
    typeof x.name !== 'string' ||
    typeof x.quantity !== 'string'
  ) {
    return null;
  }

  return {
    productId:
      typeof x.productId === 'string'
        ? x.productId
        : x.name.toLowerCase(),

    name: x.name,

    thanglish:
      typeof x.thanglish === 'string'
        ? x.thanglish
        : typeof x.tamilName === 'string'
          ? x.tamilName
          : x.name,

    category: normalizeLegacyCategory(
      typeof x.category === 'string'
        ? x.category
        : undefined
    ),

    quantity: x.quantity,

    image:
      typeof x.image === 'string'
        ? x.image
        : undefined,

    emoji:
      typeof x.emoji === 'string'
        ? x.emoji
        : undefined,

    artKey:
      typeof x.artKey === 'string'
        ? x.artKey
        : undefined,

    tint:
      typeof x.tint === 'string'
        ? x.tint
        : '#2B2B2B',

    isCustom: Boolean(x.isCustom),
  };
}

// Migrate completed shopping sessions
function migrateHistorySession(
  raw: unknown
): HistorySession | null {
  if (!isRecord(raw)) return null;

  const s = raw;

  if (
    typeof s.id !== 'string' ||
    typeof s.completedAt !== 'string' ||
    !Array.isArray(s.items)
  ) {
    return null;
  }

  const items = s.items
    .map(migrateSnapshot)
    .filter(
      (item): item is HistoryItemSnapshot =>
        item !== null
    );

  if (items.length === 0) return null;

  const num = validSessionNumber(
    s.sessionNumber,
    1
  );

  return {
    id: s.id,

    listName:
      typeof s.listName === 'string' &&
      s.listName.trim()
        ? s.listName.trim()
        : `Shopping Session ${String(num).padStart(2, '0')}`,

    sessionNumber: num,
    completedAt: validDate(s.completedAt),
    totalItems: items.length,
    items,
    status: 'Completed',
  };
}

// Safely migrate custom products
function migrateCustomProduct(
  raw: unknown
): Product | null {
  if (!isRecord(raw)) return null;

  const p = raw;

  if (
    typeof p.id !== 'string' ||
    typeof p.name !== 'string'
  ) {
    return null;
  }

  const aliases = Array.isArray(p.aliases)
    ? p.aliases.filter(
        (alias): alias is string =>
          typeof alias === 'string' &&
          alias.trim().length > 0
      )
    : [];

  return {
    id: p.id,
    name: p.name,

    thanglish:
      typeof p.thanglish === 'string'
        ? p.thanglish
        : typeof p.tamilName === 'string'
          ? p.tamilName
          : p.name,

    aliases:
      aliases.length > 0
        ? aliases
        : [p.name.toLowerCase()],

    category: normalizeLegacyCategory(
      typeof p.category === 'string'
        ? p.category
        : undefined
    ),

    defaultUnit:
      typeof p.defaultUnit === 'string'
        ? p.defaultUnit
        : typeof p.defaultQty === 'string'
          ? p.defaultQty
          : '500 g',

    image:
      typeof p.image === 'string'
        ? p.image
        : undefined,

    tint:
      typeof p.tint === 'string'
        ? p.tint
        : '#2B2B2B',

    isCustom: true,
  };
}

// Create a new shopping list
export function createNewShoppingList(
  name = 'My Shopping List',
  items: BasketItem[] = []
): ShoppingList {
  const now = new Date().toISOString();

  return {
    id: `list-${Date.now()}-${Math.random()
      .toString(36)
      .slice(2, 8)}`,

    name: name.trim() || 'My Shopping List',
    createdAt: now,
    updatedAt: now,
    items,
  };
}

// Load saved shopping lists
export function loadShoppingLists(): ShoppingList[] {
  const v2 = safeRead<unknown>(
    KEYS.LISTS,
    null
  );

  if (Array.isArray(v2)) {
    const valid = v2
      .map(migrateShoppingList)
      .filter(
        (list): list is ShoppingList =>
          list !== null
      );

    if (valid.length > 0) {
      return valid;
    }
  }

  // Preserve legacy shopping list migration
  const legacyItemsRaw = safeRead<unknown>(
    KEYS.LEGACY_ACTIVE_LIST,
    []
  );

  const legacyItems = Array.isArray(legacyItemsRaw)
    ? legacyItemsRaw
        .map(migrateBasketItem)
        .filter(
          (item): item is BasketItem =>
            item !== null
        )
    : [];

  return [
    createNewShoppingList(
      'My Shopping List',
      legacyItems
    ),
  ];
}

// Save shopping lists
export function saveShoppingLists(
  lists: ShoppingList[]
): SaveResult {
  return safeWrite(KEYS.LISTS, lists);
}

// Load currently selected list
export function loadCurrentListId(
  lists: ShoppingList[]
): string {
  const saved = safeRead<unknown>(
    KEYS.CURRENT_LIST_ID,
    null
  );

  if (
    typeof saved === 'string' &&
    lists.some((list) => list.id === saved)
  ) {
    return saved;
  }

  return lists[0]?.id || '';
}

// Save currently selected list
export function saveCurrentListId(
  id: string
): void {
  safeWrite(KEYS.CURRENT_LIST_ID, id);
}

// Safely load custom product images
export function loadProductImages(): Record<string, string> {
  const data = safeRead<unknown>(
    KEYS.PRODUCT_IMAGES,
    {}
  );

  if (!isRecord(data)) {
    return Object.create(null);
  }

  const result: Record<string, string> =
    Object.create(null);

  for (const [key, value] of Object.entries(data)) {
    if (
      typeof value === 'string' &&
      value.trim().length > 0
    ) {
      result[key] = value;
    }
  }

  return result;
}

// Save product images
export function saveProductImages(
  map: Record<string, string>
): SaveResult {
  return safeWrite(KEYS.PRODUCT_IMAGES, map);
}

// Load shopping history
export function loadHistory(): HistorySession[] {
  const data = safeRead<unknown>(
    KEYS.HISTORY,
    []
  );

  if (!Array.isArray(data)) {
    return [];
  }

  return data
    .map(migrateHistorySession)
    .filter(
      (session): session is HistorySession =>
        session !== null
    )
    .sort(
      (a, b) =>
        new Date(b.completedAt).getTime() -
        new Date(a.completedAt).getTime()
    );
}

// Save shopping history
export function saveHistory(
  sessions: HistorySession[]
): SaveResult {
  return safeWrite(KEYS.HISTORY, sessions);
}

// Load custom products
export function loadCustomProducts(): Product[] {
  const data = safeRead<unknown>(
    KEYS.CUSTOM_PRODUCTS,
    []
  );

  if (!Array.isArray(data)) {
    return [];
  }

  return data
    .map(migrateCustomProduct)
    .filter(
      (product): product is Product =>
        product !== null
    );
}

// Save custom products
export function saveCustomProducts(
  products: Product[]
): SaveResult {
  return safeWrite(
    KEYS.CUSTOM_PRODUCTS,
    products
  );
}

// Generate next shopping session number
export function getNextSessionNumber(
  existingHistory: HistorySession[]
): number {
  const stored = validSessionNumber(
    safeRead<unknown>(
      KEYS.SESSION_COUNTER,
      0
    ),
    0
  );

  const maxExisting = existingHistory.reduce(
    (max, session) =>
      Math.max(
        max,
        validSessionNumber(
          session.sessionNumber,
          0
        )
      ),
    0
  );

  const next =
    Math.max(stored, maxExisting) + 1;

  safeWrite(KEYS.SESSION_COUNTER, next);

  return next;
}

// Create completed shopping history session
export function createHistorySessionFromList(
  list: ShoppingList,
  existingHistory: HistorySession[]
): HistorySession {
  const snapshots: HistoryItemSnapshot[] =
    list.items.map((item) => ({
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

  const sessionNumber =
    getNextSessionNumber(existingHistory);

  return {
    id: `session-${Date.now()}-${Math.random()
      .toString(36)
      .slice(2, 8)}`,

    listName:
      list.name.trim() ||
      `Shopping Session ${String(sessionNumber).padStart(2, '0')}`,

    sessionNumber,
    completedAt: new Date().toISOString(),
    totalItems: snapshots.length,
    items: snapshots,
    status: 'Completed',
  };
}

// Clear only My Basket storage
export function clearAllStorage(): void {
  if (typeof window === 'undefined') {
    return;
  }

  Object.values(KEYS).forEach((key) => {
    try {
      window.localStorage.removeItem(key);
    } catch (error) {
      console.warn(
        `Unable to remove storage: ${key}`,
        error
      );
    }
  });
}

// Calculate application storage usage
export function getStorageSizeLabel(): string {
  try {
    if (typeof window === 'undefined') {
      return '0 B';
    }

    let bytes = 0;

    Object.values(KEYS).forEach((key) => {
      const value =
        window.localStorage.getItem(key);

      if (value) {
        bytes += value.length * 2;
      }
    });

    if (bytes < 1024) {
      return `${bytes} B`;
    }

    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`;
    }

    return `${(
      bytes /
      (1024 * 1024)
    ).toFixed(2)} MB`;
  } catch {
    return '0 B';
  }
}

// Format shopping session date
export function formatSessionDate(
  iso: string
): string {
  try {
    const date = new Date(iso);

    if (!Number.isFinite(date.getTime())) {
      return iso;
    }

    return date.toLocaleDateString(
      'en-US',
      {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }
    );
  } catch {
    return iso;
  }
}

// Format shopping session time
export function formatSessionTime(
  iso: string
): string {
  try {
    const date = new Date(iso);

    if (!Number.isFinite(date.getTime())) {
      return '';
    }

    return date.toLocaleTimeString(
      'en-US',
      {
        hour: 'numeric',
        minute: '2-digit',
      }
    );
  } catch {
    return '';
  }
}

// Format shopping session title
export function formatSessionTitle(
  num: number
): string {
  return `Shopping Session ${String(num).padStart(2, '0')}`;
}
