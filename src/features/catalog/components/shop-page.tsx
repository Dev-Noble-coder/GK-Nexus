import { FunnelSimpleIcon, MagnifyingGlassIcon, XIcon } from "@phosphor-icons/react";
import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { buttonClass } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Select } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { productsQuery } from "../api/queries";
import { type Category, type Product, type ShopSearch, type SortOption, sortOptions } from "../api/schemas";
import { categories, tagMeta } from "../lib/categories";
import { ProductGrid, ProductGridSkeleton } from "./product-card";

const priceBands = [
  { id: "all", label: "Any price", test: () => true },
  { id: "u50", label: "Under ₦50k", test: (p: number) => p < 50000 },
  { id: "50-150", label: "₦50k – ₦150k", test: (p: number) => p >= 50000 && p <= 150000 },
  { id: "o150", label: "Over ₦150k", test: (p: number) => p > 150000 },
] as const;

function sortProducts(products: Product[], sort: SortOption) {
  switch (sort) {
    case "newest":
      return products.toSorted((a, b) => b.createdAt.localeCompare(a.createdAt));
    case "price-asc":
      return products.toSorted((a, b) => a.price - b.price);
    case "price-desc":
      return products.toSorted((a, b) => b.price - a.price);
    case "rating":
      return products.toSorted((a, b) => b.rating - a.rating);
    default:
      return products.toSorted((a, b) => b.sold - a.sold);
  }
}

/** The catalogue: category chips, search, price band and sort, all kept in the URL (except price). */
export function ShopPage({ search }: { search: ShopSearch }) {
  const navigate = useNavigate({ from: "/shop" });
  const { data, isPending } = useQuery(productsQuery());
  const [band, setBand] = useState<(typeof priceBands)[number]["id"]>("all");
  const [query, setQuery] = useState(search.q ?? "");
  const sort = search.sort ?? "featured";

  const setSearch = (patch: Partial<ShopSearch>) =>
    void navigate({ search: (prev) => ({ ...prev, ...patch }), replace: true, resetScroll: false });

  const q = (search.q ?? "").toLowerCase();
  const priceTest = priceBands.find((b) => b.id === band)!.test;
  const products = sortProducts(
    (data ?? []).filter(
      (p) =>
        p.status === "active" &&
        (!search.category || p.category === search.category) &&
        (!search.tag || p.tags.includes(search.tag)) &&
        (!q || `${p.name} ${p.brand} ${p.category}`.toLowerCase().includes(q)) &&
        priceTest(p.price),
    ),
    sort,
  );

  const title = search.tag
    ? tagMeta[search.tag].label === "Sale"
      ? "On sale"
      : tagMeta[search.tag].label === "New"
        ? "New arrivals"
        : `${tagMeta[search.tag].label}s`
    : search.category
      ? categories[search.category].label
      : "Shop all";

  const activeFilters = [
    search.category && { label: categories[search.category].label, clear: () => setSearch({ category: undefined }) },
    search.tag && { label: tagMeta[search.tag].label, clear: () => setSearch({ tag: undefined }) },
    search.q && { label: `“${search.q}”`, clear: () => { setQuery(""); setSearch({ q: undefined }); } },
    band !== "all" && { label: priceBands.find((b) => b.id === band)!.label, clear: () => setBand("all") },
  ].filter(Boolean) as { label: string; clear: () => void }[];

  return (
    <div className="mx-auto flex max-w-[1400px] flex-col gap-8 px-4 pt-6 sm:px-6 lg:px-10">
      <div className="flex flex-col gap-3">
        <nav className="flex items-center gap-2 type-caption text-fg-caption">
          <Link to="/" className="hover:text-fg-heading">Home</Link>
          <span>/</span>
          <span className="text-fg-heading">{title}</span>
        </nav>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h1 className="type-h1">
            {title}
            <motion.sup
              key={products.length}
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              className="ml-2 align-super type-body-sm-medium text-fg-caption"
            >
              {isPending ? "" : products.length}
            </motion.sup>
          </h1>
          <form
            className="relative w-full sm:w-80"
            onSubmit={(e) => {
              e.preventDefault();
              setSearch({ q: query.trim() || undefined });
            }}
          >
            <MagnifyingGlassIcon className="pointer-events-none absolute top-1/2 left-4 size-[18px] -translate-y-1/2 text-fg-caption" />
            <input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                if (!e.target.value) setSearch({ q: undefined });
              }}
              placeholder="Search this collection"
              aria-label="Search products"
              className="h-12 w-full rounded-full bg-card pr-4 pl-11 type-body-sm text-fg-heading shadow-card ring-1 ring-line transition placeholder:text-fg-caption focus:ring-2 focus:ring-ink focus:outline-none"
            />
          </form>
        </div>
      </div>

      {/* Category chips */}
      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
        {[{ id: undefined, label: "All", icon: null }, ...Object.entries(categories).map(([id, c]) => ({ id: id as Category, label: c.label, icon: c.icon }))].map(
          (chip) => {
            const active = search.category === chip.id;
            return (
              <button
                key={chip.label}
                type="button"
                onClick={() => setSearch({ category: chip.id })}
                className={cn(
                  "relative flex h-11 shrink-0 items-center gap-2 rounded-full px-4 type-body-sm-medium transition-colors",
                  active ? "text-white" : "bg-card text-fg-body ring-1 ring-line hover:text-fg-heading hover:ring-divider",
                )}
              >
                {active && (
                  <motion.span
                    layoutId="chip-active"
                    className="absolute inset-0 rounded-full bg-ink"
                    transition={{ type: "spring", stiffness: 500, damping: 40 }}
                  />
                )}
                {chip.icon && <chip.icon className="relative size-[18px]" />}
                <span className="relative">{chip.label}</span>
              </button>
            );
          },
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-y border-line py-3">
        <div className="flex flex-wrap items-center gap-2">
          <FunnelSimpleIcon className="size-5 text-fg-caption" />
          {priceBands.map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => setBand(b.id)}
              className={cn(
                "h-9 rounded-full px-3.5 type-caption transition",
                band === b.id ? "bg-lime text-ink" : "text-fg-body hover:bg-surface-2",
              )}
            >
              {b.label}
            </button>
          ))}
        </div>
        <label className="flex items-center gap-2 type-body-sm text-fg-caption">
          Sort
          <Select
            value={sort}
            onChange={(e) => setSearch({ sort: e.target.value === "featured" ? undefined : (e.target.value as SortOption) })}
            className="h-10 w-auto rounded-full"
          >
            {Object.entries(sortOptions).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>
        </label>
      </div>

      <AnimatePresence>
        {activeFilters.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="-mt-4 flex flex-wrap items-center gap-2"
          >
            {activeFilters.map((f) => (
              <motion.button
                layout
                key={f.label}
                type="button"
                onClick={f.clear}
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="flex h-8 items-center gap-1.5 rounded-full bg-violet-soft pr-2 pl-3 type-caption text-violet transition hover:bg-violet hover:text-white"
              >
                {f.label}
                <XIcon className="size-3.5" weight="bold" />
              </motion.button>
            ))}
            <button
              type="button"
              className="type-caption text-fg-caption underline-offset-4 hover:text-fg-heading hover:underline"
              onClick={() => {
                setBand("all");
                setQuery("");
                void navigate({ search: {}, replace: true });
              }}
            >
              Clear all
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {isPending ? (
        <ProductGridSkeleton />
      ) : products.length === 0 ? (
        <EmptyState
          icon={<MagnifyingGlassIcon />}
          title="Nothing matches just yet"
          description="Try a different search or loosen a filter. New pieces land every Friday."
          action={
            <Link to="/shop" className={buttonClass({ variant: "outline" })}>
              See everything
            </Link>
          }
        />
      ) : (
        <ProductGrid key={`${search.category}-${search.tag}-${sort}-${band}-${search.q}`} products={products} />
      )}
    </div>
  );
}
