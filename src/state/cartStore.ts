/**
 * cartStore.ts
 * ----------------------------------------------------------------------------
 * Cart state lives OUTSIDE the React tree (Zustand). This is the mechanism that
 * satisfies the "Architectural Rendering Mandate":
 *
 *   Mutating the quantity of ONE product card must NOT re-render the other
 *   30+ blocks mounted in the vertical feed.
 *
 * How the isolation actually works:
 *   - The store holds a flat map of items keyed by product id.
 *   - A ProductCard subscribes ONLY to its own slice via a selector:
 *         const qty = useItemQty(id)   ->  state.items[id]?.qty ?? 0
 *     Zustand re-renders a component only when the *selected* value changes,
 *     so adding item "A" never touches the card for item "B".
 *   - The header counter subscribes to a different selector (total count),
 *     so it updates instantly and in isolation from every block.
 *
 * No Context here on purpose: putting the cart in Context would re-render the
 * entire subtree on every increment — exactly what we are trying to avoid.
 * ----------------------------------------------------------------------------
 */
import { create } from 'zustand';

export interface CartItem {
  id: string;
  name: string;
  price: number;
  qty: number;
}

interface CartState {
  items: Record<string, CartItem>;
  addItem: (item: { id: string; name: string; price: number }) => void;
  removeItem: (id: string) => void;
  clear: () => void;
}

export const useCartStore = create<CartState>((set) => ({
  items: {},
  addItem: ({ id, name, price }) =>
    set((state) => {
      const existing = state.items[id];
      return {
        items: {
          ...state.items,
          [id]: existing
            ? { ...existing, qty: existing.qty + 1 }
            : { id, name, price, qty: 1 },
        },
      };
    }),
  removeItem: (id) =>
    set((state) => {
      const existing = state.items[id];
      if (!existing) return state;
      if (existing.qty <= 1) {
        const next = { ...state.items };
        delete next[id];
        return { items: next };
      }
      return { items: { ...state.items, [id]: { ...existing, qty: existing.qty - 1 } } };
    }),
  clear: () => set({ items: {} }),
}));

/* --------------------------- SELECTOR HOOKS ------------------------------ */
/**
 * Subscribe to a SINGLE product's quantity. A change to any other product does
 * not change this value, so the consuming card does not re-render.
 */
export const useItemQty = (id: string): number =>
  useCartStore((s) => s.items[id]?.qty ?? 0);

/**
 * Subscribe to the total item count (for the header badge). Updates in
 * isolation from the feed blocks.
 */
export const useCartCount = (): number =>
  useCartStore((s) =>
    Object.values(s.items).reduce((sum, it) => sum + it.qty, 0)
  );

/** Non-reactive accessor for use inside the action dispatcher. */
export const cartActions = {
  add: (item: { id: string; name: string; price: number }) =>
    useCartStore.getState().addItem(item),
};
