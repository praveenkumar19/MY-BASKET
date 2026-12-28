import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { registerSW } from 'virtual:pwa-register';
import { Check, Info } from 'lucide-react';
import { BottomNavigation } from './components/BottomNavigation';
import { CompletionOverlay } from './components/CompletionOverlay';
import { ConfirmModal } from './components/ConfirmModal';
import { CustomProductModal } from './components/CustomProductModal';
import { Header } from './components/Header';
import { ListNameModal } from './components/ListNameModal';
import { OfflineIndicator } from './components/OfflineIndicator';
import { QuantitySheet } from './components/QuantitySheet';
import { PRODUCTS } from './data/products';
import { CategoriesPage } from './pages/CategoriesPage';
import { HistoryPage } from './pages/HistoryPage';
import { HomePage } from './pages/HomePage';
import { ListsPage } from './pages/ListsPage';
import { SettingsPage } from './pages/SettingsPage';
import {
  AppTab,
  BasketItem,
  HistorySession,
  Product,
  ProductCategory,
  ShoppingList,
} from './types/basket';
import {
  clearAllStorage,
  createHistorySessionFromList,
  createNewShoppingList,
  loadCurrentListId,
  loadCustomProducts,
  loadHistory,
  loadProductImages,
  loadShoppingLists,
  saveCurrentListId,
  saveCustomProducts,
  saveHistory,
  saveProductImages,
  saveShoppingLists,
} from './utils/storage';

interface ToastState {
  id: number;
  message: string;
  tone: 'lemon' | 'lavender';
}

type SheetState =
  | { open: true; mode: 'add'; product: Product }
  | { open: true; mode: 'edit'; listId: string; item: BasketItem }
  | { open: false };

type ListModalState =
  | { open: true; mode: 'create' }
  | { open: true; mode: 'rename'; list: ShoppingList }
  | { open: false };

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [lists, setLists] = useState<ShoppingList[]>(() => loadShoppingLists());
  const [currentListId, setCurrentListId] = useState<string>(() =>
    loadCurrentListId(loadShoppingLists())
  );
  const [history, setHistory] = useState<HistorySession[]>(() => loadHistory());
  const [customProducts, setCustomProducts] = useState<Product[]>(() => loadCustomProducts());
  const [productImages, setProductImages] = useState<Record<string, string>>(() =>
    loadProductImages()
  );

  const [sheet, setSheet] = useState<SheetState>({ open: false });
  const [listModal, setListModal] = useState<ListModalState>({ open: false });
  const [listToDelete, setListToDelete] = useState<ShoppingList | null>(null);
  const [customModal, setCustomModal] = useState<{ open: boolean; initialName: string }>({
    open: false,
    initialName: '',
  });
  const [completedSession, setCompletedSession] = useState<HistorySession | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);

  const completingListIdsRef = useRef<Set<string>>(new Set());
  const toastTimerRef = useRef<number | null>(null);

  const currentList = useMemo(
    () => lists.find((l) => l.id === currentListId) || lists[0] || null,
    [lists, currentListId]
  );

  const allProducts = useMemo(() => [...PRODUCTS, ...customProducts], [customProducts]);

  const totalActiveItems = useMemo(
    () => lists.reduce((sum, l) => sum + l.items.length, 0),
    [lists]
  );

  const totalPurchasedHistoryItems = useMemo(
    () => history.reduce((sum, s) => sum + s.totalItems, 0),
    [history]
  );

  const resolveImage = useCallback(
    (productId: string, fallback?: string): string | undefined => {
      return productImages[productId] || fallback;
    },
    [productImages]
  );

  // Sync service worker
  useEffect(() => {
    try {
      registerSW({ immediate: true });
    } catch {
      // ignore if unavailable
    }
  }, []);

  const showToast = useCallback((message: string, tone: 'lemon' | 'lavender' = 'lemon') => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    setToast({ id: Date.now(), message, tone });
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2600);
  }, []);

  // Persist to Local Storage safely
  useEffect(() => {
    const res = saveShoppingLists(lists);
    if (!res.ok && res.error) showToast(res.error, 'lavender');
  }, [lists, showToast]);

  useEffect(() => {
    if (currentList?.id) saveCurrentListId(currentList.id);
  }, [currentList?.id]);

  useEffect(() => {
    const res = saveHistory(history);
    if (!res.ok && res.error) showToast(res.error, 'lavender');
  }, [history, showToast]);

  useEffect(() => {
    const res = saveCustomProducts(customProducts);
    if (!res.ok && res.error) showToast(res.error, 'lavender');
  }, [customProducts, showToast]);

  useEffect(() => {
    const res = saveProductImages(productImages);
    if (!res.ok && res.error) showToast(res.error, 'lavender');
  }, [productImages, showToast]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Per-list Automatic Completion (completing ONE list never affects others!)
  useEffect(() => {
    const completedCandidate = lists.find(
      (list) =>
        list.items.length > 0 &&
        list.items.every((item) => item.checked) &&
        !completingListIdsRef.current.has(list.id)
    );

    if (!completedCandidate) return;

    completingListIdsRef.current.add(completedCandidate.id);
    const listSnapshot: ShoppingList = {
      ...completedCandidate,
      items: [...completedCandidate.items],
    };

    const timer = window.setTimeout(() => {
      setHistory((prevHistory) => {
        const session = createHistorySessionFromList(listSnapshot, prevHistory);
        setCompletedSession(session);
        return [session, ...prevHistory];
      });

      setLists((prevLists) => {
        const remaining = prevLists.filter((l) => l.id !== listSnapshot.id);
        if (remaining.length === 0) {
          const fresh = createNewShoppingList('My Shopping List');
          setCurrentListId(fresh.id);
          return [fresh];
        }
        if (currentListId === listSnapshot.id) {
          setCurrentListId(remaining[0].id);
        }
        return remaining;
      });
    }, 360);

    return () => {
      window.clearTimeout(timer);
      completingListIdsRef.current.delete(completedCandidate.id);
    };
  }, [lists, currentListId]);

  const ensureCurrentListId = useCallback((): string => {
    if (currentList) return currentList.id;
    const fresh = createNewShoppingList('My Shopping List');
    setLists([fresh]);
    setCurrentListId(fresh.id);
    return fresh.id;
  }, [currentList]);

  // --- List Management ---
  const handleCreateOrRenameList = useCallback(
    (name: string) => {
      if (!listModal.open) return;

      if (listModal.mode === 'create') {
        const newList = createNewShoppingList(name);
        setLists((prev) => [newList, ...prev]);
        setCurrentListId(newList.id);
        setActiveTab('home');
        showToast(`Created "${newList.name}"`, 'lemon');
      } else {
        const targetId = listModal.list.id;
        setLists((prev) =>
          prev.map((l) =>
            l.id === targetId ? { ...l, name, updatedAt: new Date().toISOString() } : l
          )
        );
        showToast(`Renamed to "${name}"`, 'lemon');
      }

      setListModal({ open: false });
    },
    [listModal, showToast]
  );

  const handleDuplicateList = useCallback(
    (list: ShoppingList) => {
      const clonedItems: BasketItem[] = list.items.map((item) => ({
        ...item,
        id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        checked: false,
        addedAt: new Date().toISOString(),
      }));
      const copy = createNewShoppingList(`${list.name} (Copy)`, clonedItems);
      setLists((prev) => [copy, ...prev]);
      setCurrentListId(copy.id);
      showToast(`Duplicated "${list.name}"`, 'lavender');
    },
    [showToast]
  );

  const handleConfirmDeleteList = useCallback(() => {
    if (!listToDelete) return;
    const deletedName = listToDelete.name;
    setLists((prev) => {
      const remaining = prev.filter((l) => l.id !== listToDelete.id);
      if (remaining.length === 0) {
        const fresh = createNewShoppingList('My Shopping List');
        setCurrentListId(fresh.id);
        return [fresh];
      }
      if (currentListId === listToDelete.id) {
        setCurrentListId(remaining[0].id);
      }
      return remaining;
    });
    setListToDelete(null);
    showToast(`Deleted "${deletedName}"`, 'lavender');
  }, [listToDelete, currentListId, showToast]);

  // --- Item Management ---
  const handleSelectToAdd = useCallback(
    (product: Product) => {
      const activeItems = currentList?.items || [];
      const existing = activeItems.find(
        (i) =>
          i.productId === product.id ||
          i.name.toLowerCase() === product.name.toLowerCase()
      );
      if (existing && currentList) {
        showToast(`${product.name} is already in ${currentList.name}`, 'lavender');
        setSheet({ open: true, mode: 'edit', listId: currentList.id, item: existing });
        return;
      }
      setSheet({ open: true, mode: 'add', product });
    },
    [currentList, showToast]
  );

  const handleEditExisting = useCallback(
    (itemId: string) => {
      if (!currentList) return;
      const found = currentList.items.find((i) => i.id === itemId);
      if (found) setSheet({ open: true, mode: 'edit', listId: currentList.id, item: found });
    },
    [currentList]
  );

  const handleConfirmSheet = useCallback(
    (quantity: string) => {
      if (!sheet.open) return;

      if (sheet.mode === 'add') {
        const targetListId = ensureCurrentListId();
        const p = sheet.product;
        const resolvedImg = resolveImage(p.id, p.image);

        setLists((prev) =>
          prev.map((l) => {
            if (l.id !== targetListId) return l;
            const dup = l.items.find(
              (i) => i.productId === p.id || i.name.toLowerCase() === p.name.toLowerCase()
            );
            if (dup) {
              return {
                ...l,
                updatedAt: new Date().toISOString(),
                items: l.items.map((i) => (i.id === dup.id ? { ...i, quantity } : i)),
              };
            }
            const newItem: BasketItem = {
              id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
              productId: p.id,
              name: p.name,
              thanglish: p.thanglish,
              category: p.category,
              quantity,
              image: resolvedImg,
              tint: p.tint,
              checked: false,
              addedAt: new Date().toISOString(),
              isCustom: p.isCustom,
            };
            return {
              ...l,
              updatedAt: new Date().toISOString(),
              items: [newItem, ...l.items],
            };
          })
        );
        showToast(`Added ${p.name} · ${quantity}`, 'lemon');
      } else {
        setLists((prev) =>
          prev.map((l) =>
            l.id !== sheet.listId
              ? l
              : {
                  ...l,
                  updatedAt: new Date().toISOString(),
                  items: l.items.map((i) =>
                    i.id === sheet.item.id ? { ...i, quantity } : i
                  ),
                }
          )
        );
        showToast(`Updated ${sheet.item.name} · ${quantity}`, 'lemon');
      }

      setSheet({ open: false });
    },
    [sheet, ensureCurrentListId, resolveImage, showToast]
  );

  const handleUploadProductImage = useCallback(
    (productId: string, dataUrl: string) => {
      setProductImages((prev) => ({ ...prev, [productId]: dataUrl }));
      setLists((prev) =>
        prev.map((l) => ({
          ...l,
          items: l.items.map((i) =>
            i.productId === productId ? { ...i, image: dataUrl } : i
          ),
        }))
      );
      showToast('Product photo updated', 'lemon');
    },
    [showToast]
  );

  const handleSaveCustomProduct = useCallback(
    (payload: {
      name: string;
      thanglish: string;
      category: ProductCategory;
      quantity: string;
      image?: string;
    }) => {
      const targetListId = ensureCurrentListId();
      const customId = `custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const newProduct: Product = {
        id: customId,
        name: payload.name,
        thanglish: payload.thanglish,
        aliases: [payload.name.toLowerCase(), payload.thanglish.toLowerCase()],
        category: payload.category,
        defaultUnit: payload.quantity,
        image: payload.image,
        tint: '#2E2E2E',
        isCustom: true,
      };

      setCustomProducts((prev) => [...prev, newProduct]);
      if (payload.image) {
        setProductImages((prev) => ({ ...prev, [customId]: payload.image! }));
      }

      const newItem: BasketItem = {
        id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        productId: customId,
        name: newProduct.name,
        thanglish: newProduct.thanglish,
        category: newProduct.category,
        quantity: payload.quantity,
        image: payload.image,
        tint: newProduct.tint,
        checked: false,
        addedAt: new Date().toISOString(),
        isCustom: true,
      };

      setLists((prev) =>
        prev.map((l) =>
          l.id === targetListId
            ? { ...l, updatedAt: new Date().toISOString(), items: [newItem, ...l.items] }
            : l
        )
      );

      setCustomModal({ open: false, initialName: '' });
      showToast(`Added ${newProduct.name} · ${payload.quantity}`, 'lemon');
    },
    [ensureCurrentListId, showToast]
  );

  const handleToggleItem = useCallback(
    (itemId: string) => {
      if (!currentList) return;
      setLists((prev) =>
        prev.map((l) =>
          l.id !== currentList.id
            ? l
            : {
                ...l,
                updatedAt: new Date().toISOString(),
                items: l.items.map((item) =>
                  item.id === itemId ? { ...item, checked: !item.checked } : item
                ),
              }
        )
      );
    },
    [currentList]
  );

  const handleDeleteItem = useCallback(
    (itemId: string) => {
      if (!currentList) return;
      const found = currentList.items.find((i) => i.id === itemId);
      setLists((prev) =>
        prev.map((l) =>
          l.id !== currentList.id
            ? l
            : {
                ...l,
                updatedAt: new Date().toISOString(),
                items: l.items.filter((i) => i.id !== itemId),
              }
        )
      );
      if (found) showToast(`Removed ${found.name}`, 'lavender');
    },
    [currentList, showToast]
  );

  // --- Buy Again: creates a NEW active named shopping list with all items unchecked ---
  const handleBuyAgain = useCallback(
    (session: HistorySession) => {
      const restoredItems: BasketItem[] = session.items.map((snap) => ({
        id: `restored-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        productId: snap.productId,
        name: snap.name,
        thanglish: snap.thanglish,
        category: snap.category,
        quantity: snap.quantity,
        image: resolveImage(snap.productId, snap.image),
        tint: snap.tint,
        checked: false,
        addedAt: new Date().toISOString(),
        isCustom: snap.isCustom,
      }));

      const newList = createNewShoppingList(session.listName, restoredItems);
      setLists((prev) => [newList, ...prev]);
      setCurrentListId(newList.id);
      setActiveTab('home');
      showToast(`Restored "${session.listName}" with ${restoredItems.length} items`, 'lavender');
    },
    [resolveImage, showToast]
  );

  const handleDeleteSession = useCallback(
    (id: string) => {
      setHistory((prev) => prev.filter((s) => s.id !== id));
      showToast('History session deleted', 'lavender');
    },
    [showToast]
  );

  const handleClearActiveLists = useCallback(() => {
    const fresh = createNewShoppingList('My Shopping List');
    setLists([fresh]);
    setCurrentListId(fresh.id);
    showToast('Active shopping lists cleared', 'lavender');
  }, [showToast]);

  const handleClearHistory = useCallback(() => {
    setHistory([]);
    showToast('Shopping history cleared', 'lavender');
  }, [showToast]);

  const handleResetAll = useCallback(() => {
    clearAllStorage();
    const fresh = createNewShoppingList('My Shopping List');
    setLists([fresh]);
    setCurrentListId(fresh.id);
    setHistory([]);
    setCustomProducts([]);
    setProductImages({});
    setCompletedSession(null);
    setActiveTab('home');
    showToast('All app data has been reset', 'lavender');
  }, [showToast]);

  return (
    <div className="min-h-svh bg-[#171717] text-white flex flex-col">
      <Header
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        listsCount={lists.length}
        historyCount={history.length}
      />

      <main className="flex-1">
        {activeTab === 'home' && (
          <HomePage
            products={allProducts}
            lists={lists}
            currentList={currentList}
            onSelectList={(id) => setCurrentListId(id)}
            onOpenCreateList={() => setListModal({ open: true, mode: 'create' })}
            onOpenRenameList={(list) => setListModal({ open: true, mode: 'rename', list })}
            onOpenAllLists={() => setActiveTab('lists')}
            onOpenCategories={() => setActiveTab('categories')}
            onSelectToAdd={handleSelectToAdd}
            onEditExisting={handleEditExisting}
            onOpenCustomModal={(initialName) => setCustomModal({ open: true, initialName })}
            onToggleItem={handleToggleItem}
            onDeleteItem={handleDeleteItem}
            resolveImage={resolveImage}
          />
        )}

        {activeTab === 'lists' && (
          <ListsPage
            lists={lists}
            currentListId={currentList?.id || ''}
            onOpenList={(id) => {
              setCurrentListId(id);
              setActiveTab('home');
            }}
            onCreateList={() => setListModal({ open: true, mode: 'create' })}
            onRenameList={(list) => setListModal({ open: true, mode: 'rename', list })}
            onDuplicateList={handleDuplicateList}
            onDeleteList={(list) => setListToDelete(list)}
            resolveImage={resolveImage}
          />
        )}

        {activeTab === 'categories' && (
          <CategoriesPage
            products={allProducts}
            lists={lists}
            currentList={currentList}
            onSelectList={(id) => setCurrentListId(id)}
            onSelectToAdd={handleSelectToAdd}
            onEditExisting={handleEditExisting}
            onOpenCustomModal={(initialName) => setCustomModal({ open: true, initialName })}
            resolveImage={resolveImage}
          />
        )}

        {activeTab === 'history' && (
          <HistoryPage
            sessions={history}
            onBuyAgain={handleBuyAgain}
            onDeleteSession={handleDeleteSession}
            onGoToLists={() => setActiveTab('lists')}
            resolveImage={resolveImage}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsPage
            listsCount={lists.length}
            activeItemsCount={totalActiveItems}
            historyCount={history.length}
            totalPurchasedItems={totalPurchasedHistoryItems}
            customProductsCount={customProducts.length}
            onClearActiveLists={handleClearActiveLists}
            onClearHistory={handleClearHistory}
            onResetAll={handleResetAll}
          />
        )}
      </main>

      <BottomNavigation
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        listsCount={lists.length}
        historyCount={history.length}
      />

      {sheet.open && (
        <QuantitySheet
          open={true}
          mode={sheet.mode}
          productId={sheet.mode === 'add' ? sheet.product.id : sheet.item.productId}
          name={sheet.mode === 'add' ? sheet.product.name : sheet.item.name}
          thanglish={
            sheet.mode === 'add' ? sheet.product.thanglish : sheet.item.thanglish
          }
          category={
            sheet.mode === 'add' ? sheet.product.category : sheet.item.category
          }
          image={resolveImage(
            sheet.mode === 'add' ? sheet.product.id : sheet.item.productId,
            sheet.mode === 'add' ? sheet.product.image : sheet.item.image
          )}
          initialQuantity={
            sheet.mode === 'add' ? sheet.product.defaultUnit : sheet.item.quantity
          }
          onConfirm={handleConfirmSheet}
          onUploadProductImage={handleUploadProductImage}
          onClose={() => setSheet({ open: false })}
        />
      )}

      <ListNameModal
        open={listModal.open}
        mode={listModal.open ? listModal.mode : 'create'}
        initialName={
          listModal.open && listModal.mode === 'rename'
            ? listModal.list.name
            : 'My Shopping List'
        }
        onConfirm={handleCreateOrRenameList}
        onClose={() => setListModal({ open: false })}
      />

      <CustomProductModal
        open={customModal.open}
        initialName={customModal.initialName}
        onSave={handleSaveCustomProduct}
        onClose={() => setCustomModal({ open: false, initialName: '' })}
      />

      <ConfirmModal
        open={Boolean(listToDelete)}
        title="Delete shopping list?"
        description={
          listToDelete
            ? `Permanently delete "${listToDelete.name}" and its ${listToDelete.items.length} ${listToDelete.items.length === 1 ? 'item' : 'items'}?`
            : ''
        }
        confirmLabel="Delete List"
        onCancel={() => setListToDelete(null)}
        onConfirm={handleConfirmDeleteList}
      />

      <CompletionOverlay
        session={completedSession}
        onDismiss={() => setCompletedSession(null)}
        onViewHistory={() => {
          setCompletedSession(null);
          setActiveTab('history');
        }}
      />

      {toast && (
        <div
          key={toast.id}
          role="status"
          aria-live="polite"
          className="fixed bottom-[76px] md:bottom-6 left-1/2 -translate-x-1/2 z-50 max-w-[90vw] px-4 py-2.5 rounded-2xl bg-[#303030] border border-[#3A3A3A] shadow-2xl shadow-black/50 flex items-center gap-2 text-sm font-medium text-white animate-fade-up"
        >
          {toast.tone === 'lemon' ? (
            <Check className="w-4 h-4 text-[#FFF21A] shrink-0" />
          ) : (
            <Info className="w-4 h-4 text-[#A66BFF] shrink-0" />
          )}
          <span className="truncate">{toast.message}</span>
        </div>
      )}

      <OfflineIndicator />
    </div>
  );
}
