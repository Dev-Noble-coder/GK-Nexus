import { create } from "zustand";
import { persist } from "zustand/middleware";

export type CartLine = {
  /** productId + options, so the same product in two sizes is two lines. */
  key: string;
  productId: string;
  qty: number;
  color: string | null;
  size: string | null;
};

type CartState = {
  lines: CartLine[];
  open: boolean;
  /** Bumped on every add, so the cart icon can play its little bounce. */
  pulse: number;
  add: (line: Omit<CartLine, "key" | "qty">, qty?: number) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
  setOpen: (open: boolean) => void;
};

const lineKey = (productId: string, color: string | null, size: string | null) =>
  [productId, color ?? "-", size ?? "-"].join(":");

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      open: false,
      pulse: 0,
      add: (line, qty = 1) =>
        set((state) => {
          const key = lineKey(line.productId, line.color, line.size);
          const existing = state.lines.find((l) => l.key === key);
          const lines = existing
            ? state.lines.map((l) => (l.key === key ? { ...l, qty: l.qty + qty } : l))
            : [...state.lines, { ...line, key, qty }];
          return { lines, pulse: state.pulse + 1 };
        }),
      setQty: (key, qty) =>
        set((state) => ({
          lines:
            qty <= 0
              ? state.lines.filter((l) => l.key !== key)
              : state.lines.map((l) => (l.key === key ? { ...l, qty } : l)),
        })),
      remove: (key) => set((state) => ({ lines: state.lines.filter((l) => l.key !== key) })),
      clear: () => set({ lines: [] }),
      setOpen: (open) => set({ open }),
    }),
    { name: "gk-nexus-cart", partialize: (state) => ({ lines: state.lines }) },
  ),
);

export const useCartCount = () => useCartStore((s) => s.lines.reduce((sum, l) => sum + l.qty, 0));
