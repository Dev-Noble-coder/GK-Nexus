import type { Product, ProductInput } from "@/features/catalog/api/schemas";
import type { Customer } from "@/features/customers/api/schemas";
import type { Order, OrderStatus } from "@/features/orders/api/schemas";
import { slugify } from "@/lib/format";
import { seedCustomers, seedOrders, seedProducts } from "./seed";

/**
 * The mock backend: an in-browser database kept in localStorage, so what the admin changes
 * (prices, stock, order statuses) shows up in the storefront and survives a reload.
 * Only `src/lib/api.ts`'s `request()` callers (feature `api/` folders) touch it.
 */

const KEY = "gk-nexus-db-v1";

type Db = {
  products: Product[];
  orders: Order[];
  customers: Customer[];
  settings: StoreSettings;
};

export type StoreSettings = {
  storeName: string;
  supportEmail: string;
  freeShippingOver: number;
  flatShipping: number;
  announcement: string;
  maintenance: boolean;
};

const defaultSettings: StoreSettings = {
  storeName: "GK Nexus",
  supportEmail: "hello@gknexus.store",
  freeShippingOver: 150000,
  flatShipping: 3500,
  announcement: "Free delivery in Lagos & Abuja on orders over ₦150,000",
  maintenance: false,
};

function load(): Db {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw) as Db;
  } catch {
    // Corrupt or unavailable storage: start over from the seed.
  }
  return {
    products: structuredClone(seedProducts),
    orders: structuredClone(seedOrders),
    customers: structuredClone(seedCustomers),
    settings: defaultSettings,
  };
}

let db = load();

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(db));
  } catch {
    // Storage full or blocked: keep working in memory.
  }
}

export function resetDb() {
  localStorage.removeItem(KEY);
  db = load();
}

const newId = (prefix: string) => `${prefix}_${Math.random().toString(36).slice(2, 9)}`;

export const productsTable = {
  list: () => db.products,
  bySlug: (slug: string) => db.products.find((p) => p.slug === slug) ?? null,
  create(input: ProductInput): Product {
    const product: Product = {
      ...input,
      id: newId("prd"),
      slug: `${slugify(input.name)}-${Math.random().toString(36).slice(2, 5)}`,
      gallery: [input.image],
      colors: [],
      sizes: [],
      highlights: [],
      rating: 0,
      reviews: 0,
      sold: 0,
      createdAt: new Date().toISOString(),
    };
    db.products = [product, ...db.products];
    save();
    return product;
  },
  update(id: string, input: Partial<ProductInput>): Product {
    const index = db.products.findIndex((p) => p.id === id);
    const current = db.products[index];
    if (!current) throw new Error("Product not found");
    const updated = { ...current, ...input };
    if (input.image && !current.gallery.includes(input.image)) {
      updated.gallery = [input.image, ...current.gallery.slice(1)];
    }
    db.products[index] = updated;
    save();
    return updated;
  },
  remove(id: string) {
    db.products = db.products.filter((p) => p.id !== id);
    save();
    return { id };
  },
};

export const ordersTable = {
  list: () => db.orders,
  byEmail: (email: string) => db.orders.filter((o) => o.customer.email === email),
  create(order: Omit<Order, "id" | "number" | "createdAt" | "status">): Order {
    const created: Order = {
      ...order,
      id: newId("ord"),
      number: `GKN-${(24849 + db.orders.length - 48).toString()}`,
      status: "pending",
      createdAt: new Date().toISOString(),
    };
    db.orders = [created, ...db.orders];
    // Take the stock and count the sale.
    for (const item of order.items) {
      const product = db.products.find((p) => p.id === item.productId);
      if (product) {
        product.stock = Math.max(0, product.stock - item.qty);
        product.sold += item.qty;
      }
    }
    upsertCustomer(created);
    save();
    return created;
  },
  setStatus(id: string, status: OrderStatus): Order {
    const order = db.orders.find((o) => o.id === id);
    if (!order) throw new Error("Order not found");
    order.status = status;
    save();
    return order;
  },
};

function upsertCustomer(order: Order) {
  const existing = db.customers.find((c) => c.email === order.customer.email);
  if (existing) {
    existing.orders += 1;
    existing.spent += order.total;
    existing.lastOrderAt = order.createdAt;
    return;
  }
  db.customers = [
    {
      id: newId("cus"),
      name: order.customer.name,
      email: order.customer.email,
      city: order.address.city,
      orders: 1,
      spent: order.total,
      lastOrderAt: order.createdAt,
      joinedAt: order.createdAt,
      status: "active",
    },
    ...db.customers,
  ];
}

export const customersTable = {
  list: () => db.customers,
  setStatus(id: string, status: Customer["status"]) {
    const customer = db.customers.find((c) => c.id === id);
    if (!customer) throw new Error("Customer not found");
    customer.status = status;
    save();
    return customer;
  },
};

export const settingsTable = {
  get: () => db.settings,
  update(input: Partial<StoreSettings>) {
    db.settings = { ...db.settings, ...input };
    save();
    return db.settings;
  },
};
