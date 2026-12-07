import { useQuery } from "@tanstack/react-query";
import { settingsQuery } from "@/features/admin/api/queries";
import type { Product } from "@/features/catalog/api/schemas";
import { productsQuery } from "@/features/catalog/api/queries";
import { type CartLine, useCartStore } from "@/stores/cart-store";

export type CartDetailLine = CartLine & { product: Product };

/**
 * The cart joined with the catalogue (current prices and stock) and its totals, using the
 * store's shipping rules. Lines whose product was deleted are dropped.
 */
export function useCartDetails() {
  const lines = useCartStore((s) => s.lines);
  const { data: products, isPending } = useQuery(productsQuery());
  const { data: settings } = useQuery(settingsQuery());

  const detailed: CartDetailLine[] = [];
  for (const line of lines) {
    const product = products?.find((p) => p.id === line.productId);
    if (product) detailed.push({ ...line, product });
  }

  const subtotal = detailed.reduce((sum, line) => sum + line.product.price * line.qty, 0);
  const savings = detailed.reduce(
    (sum, line) => sum + Math.max(0, (line.product.compareAt ?? 0) - line.product.price) * line.qty,
    0,
  );
  const freeOver = settings?.freeShippingOver ?? 150000;
  const flat = settings?.flatShipping ?? 3500;
  const shipping = subtotal === 0 || subtotal >= freeOver ? 0 : flat;

  return {
    lines: detailed,
    isPending: isPending && lines.length > 0,
    count: detailed.reduce((sum, l) => sum + l.qty, 0),
    subtotal,
    savings,
    shipping,
    total: subtotal + shipping,
    freeOver,
    /** 0–1: how close the cart is to free shipping. */
    freeProgress: Math.min(1, subtotal / freeOver),
  };
}
