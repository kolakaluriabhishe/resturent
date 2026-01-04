import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { MenuItem } from '@shared/schema';

interface CartItem {
  menuItem: MenuItem;
  quantity: number;
}

interface CartStore {
  items: CartItem[];
  addItem: (item: MenuItem) => void;
  removeItem: (itemId: number) => void;
  updateQuantity: (itemId: number, quantity: number) => void;
  clearCart: () => void;
  total: () => number;
}

export const useCart = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      addItem: (menuItem) => set((state) => {
        const existing = state.items.find((i) => i.menuItem.id === menuItem.id);
        if (existing) {
          return {
            items: state.items.map((i) =>
              i.menuItem.id === menuItem.id
                ? { ...i, quantity: i.quantity + 1 }
                : i
            ),
          };
        }
        return { items: [...state.items, { menuItem, quantity: 1 }] };
      }),
      removeItem: (itemId) => set((state) => ({
        items: state.items.filter((i) => i.menuItem.id !== itemId),
      })),
      updateQuantity: (itemId, quantity) => set((state) => {
        if (quantity <= 0) {
          return {
            items: state.items.filter((i) => i.menuItem.id !== itemId),
          };
        }
        return {
          items: state.items.map((i) =>
            i.menuItem.id === itemId ? { ...i, quantity } : i
          ),
        };
      }),
      clearCart: () => set({ items: [] }),
      total: () => {
        const items = get().items;
        return items.reduce((sum, item) => sum + (item.menuItem.price * item.quantity), 0);
      },
    }),
    {
      name: 'restaurant-cart-storage',
    }
  )
);
