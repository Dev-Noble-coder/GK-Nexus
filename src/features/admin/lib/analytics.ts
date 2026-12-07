import type { Order, OrderStatus } from "@/features/orders/api/schemas";

const DAY = 86_400_000;

const counted = (o: Order) => o.status !== "cancelled";

/** Revenue and order count per day for the last `days` days (oldest first). */
export function dailySeries(orders: Order[], days: number) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const start = today.getTime() - (days - 1) * DAY;
  const buckets = Array.from({ length: days }, (_, i) => {
    const date = new Date(start + i * DAY);
    return {
      date: date.toLocaleDateString("en-GB", { day: "numeric", month: "short" }),
      revenue: 0,
      orders: 0,
    };
  });
  for (const order of orders) {
    if (!counted(order)) continue;
    const t = new Date(order.createdAt);
    t.setHours(0, 0, 0, 0);
    const index = Math.round((t.getTime() - start) / DAY);
    const bucket = buckets[index];
    if (bucket) {
      bucket.revenue += order.total;
      bucket.orders += 1;
    }
  }
  return buckets;
}

/** Totals for the last `days` days and the same span before it, for trend arrows. */
export function periodStats(orders: Order[], days: number) {
  const now = Date.now();
  const inRange = (o: Order, from: number, to: number) => {
    const t = new Date(o.createdAt).getTime();
    return t > now - from * DAY && t <= now - to * DAY;
  };
  const current = orders.filter((o) => counted(o) && inRange(o, days, 0));
  const previous = orders.filter((o) => counted(o) && inRange(o, days * 2, days));
  const sum = (list: Order[]) => list.reduce((s, o) => s + o.total, 0);
  const change = (a: number, b: number) => (b === 0 ? (a > 0 ? 100 : 0) : ((a - b) / b) * 100);
  const revenue = sum(current);
  const prevRevenue = sum(previous);
  const aov = current.length ? revenue / current.length : 0;
  const prevAov = previous.length ? prevRevenue / previous.length : 0;
  return {
    revenue,
    revenueChange: change(revenue, prevRevenue),
    orders: current.length,
    ordersChange: change(current.length, previous.length),
    aov,
    aovChange: change(aov, prevAov),
    customers: new Set(current.map((o) => o.customer.email)).size,
    customersChange: change(
      new Set(current.map((o) => o.customer.email)).size,
      new Set(previous.map((o) => o.customer.email)).size,
    ),
  };
}

export function statusBreakdown(orders: Order[]) {
  const counts: Record<OrderStatus, number> = { pending: 0, processing: 0, shipped: 0, delivered: 0, cancelled: 0 };
  for (const o of orders) counts[o.status] += 1;
  return counts;
}
