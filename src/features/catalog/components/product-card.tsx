import { HeartIcon, PlusIcon } from "@phosphor-icons/react";
import { Link } from "@tanstack/react-router";
import { AnimatePresence, motion } from "motion/react";
import type { MouseEvent } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Img } from "@/components/ui/image";
import { Rating } from "@/components/ui/rating";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useCartStore } from "@/stores/cart-store";
import { useWishlistStore } from "@/stores/wishlist-store";
import type { Product } from "../api/schemas";
import { categories, discountPercent, tagMeta } from "../lib/categories";

export function WishlistButton({ product, className }: { product: Product; className?: string }) {
  const saved = useWishlistStore((s) => s.ids.includes(product.id));
  const toggle = useWishlistStore((s) => s.toggle);
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.8 }}
      aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
      aria-pressed={saved}
      onClick={(event) => {
        event.preventDefault();
        const nowSaved = toggle(product.id);
        toast(nowSaved ? "Saved to your wishlist" : "Removed from your wishlist", {
          description: product.name,
        });
      }}
      className={cn(
        "grid size-10 place-items-center rounded-full bg-card/90 text-fg-heading shadow-card backdrop-blur transition-colors hover:bg-card",
        className,
      )}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={saved ? "on" : "off"}
          initial={{ scale: 0.3, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.3, opacity: 0 }}
          transition={{ type: "spring", stiffness: 500, damping: 15 }}
        >
          <HeartIcon weight={saved ? "fill" : "regular"} className={cn("size-5", saved && "text-error-500")} />
        </motion.span>
      </AnimatePresence>
    </motion.button>
  );
}

/**
 * A product in a grid. On hover the photo zooms (or swaps to the second shot) and a quick-add
 * button rises from the bottom; quick add uses the first colour and size.
 */
export function ProductCard({ product, priority }: { product: Product; priority?: boolean }) {
  const add = useCartStore((s) => s.add);
  const off = discountPercent(product.price, product.compareAt);
  const second = product.gallery[1];
  const soldOut = product.stock === 0;

  function quickAdd(event: MouseEvent<HTMLButtonElement>) {
    event.preventDefault();
    add({ productId: product.id, color: product.colors[0]?.name ?? null, size: product.sizes[0] ?? null });
    toast.success("Added to bag", { description: product.name });
  }

  return (
    <Link
      to="/products/$slug"
      params={{ slug: product.slug }}
      className="group flex flex-col gap-3.5 rounded-3xl outline-none focus-visible:ring-2 focus-visible:ring-violet"
    >
      <div className="relative aspect-[4/5] overflow-hidden rounded-3xl bg-surface-2">
        <Img
          src={product.image}
          alt={product.name}
          loading={priority ? "eager" : "lazy"}
          className="absolute inset-0"
          imgClassName={cn(
            "transition-[transform,opacity,filter] duration-700 ease-out-expo group-hover:scale-[1.06]",
            second && "group-hover:opacity-0",
          )}
        />
        {second && (
          <Img
            src={second}
            alt=""
            aria-hidden
            className="absolute inset-0 bg-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100"
            imgClassName="scale-[1.06] transition-transform duration-700 ease-out-expo group-hover:scale-100"
          />
        )}

        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {soldOut ? (
            <Badge tone="neutral">Sold out</Badge>
          ) : (
            <>
              {off > 0 && <Badge tone="error">−{off}%</Badge>}
              {product.tags
                .filter((t) => t !== "sale")
                .slice(0, 1)
                .map((t) => (
                  <Badge key={t} tone={tagMeta[t].tone}>
                    {tagMeta[t].label}
                  </Badge>
                ))}
            </>
          )}
        </div>
        <WishlistButton product={product} className="absolute top-3 right-3 opacity-100 sm:translate-y-[-4px] sm:opacity-0 sm:transition sm:duration-300 sm:group-hover:translate-y-0 sm:group-hover:opacity-100 sm:has-[[aria-pressed=true]]:opacity-100" />

        {!soldOut && (
          <button
            type="button"
            onClick={quickAdd}
            className="absolute inset-x-3 bottom-3 flex h-11 translate-y-[calc(100%+12px)] items-center justify-center gap-2 rounded-full bg-ink/90 type-body-sm-medium text-white backdrop-blur transition-[transform,background-color] duration-500 ease-out-expo group-hover:translate-y-0 hover:bg-ink active:scale-[0.97] max-sm:hidden"
          >
            <PlusIcon className="size-4" weight="bold" />
            Quick add
          </button>
        )}
      </div>

      <div className="flex flex-col gap-1 px-1">
        <div className="flex items-center justify-between gap-2">
          <span className="type-caption text-fg-caption">
            {product.brand} · {categories[product.category].label}
          </span>
          <Rating value={product.rating} />
        </div>
        <h3 className="truncate type-body-sm-medium text-fg-heading transition-colors group-hover:text-violet">
          {product.name}
        </h3>
        <div className="flex items-baseline gap-2">
          <span className="type-price text-fg-heading">{formatPrice(product.price)}</span>
          {product.compareAt && product.compareAt > product.price && (
            <span className="type-caption text-fg-caption line-through">{formatPrice(product.compareAt)}</span>
          )}
        </div>
        {product.colors.length > 1 && (
          <div className="mt-1 flex gap-1">
            {product.colors.map((color) => (
              <span
                key={color.name}
                title={color.name}
                className="size-3.5 rounded-full ring-1 ring-black/10"
                style={{ background: color.hex }}
              />
            ))}
          </div>
        )}
      </div>
    </Link>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="flex flex-col gap-3.5">
      <div className="skeleton aspect-[4/5] rounded-3xl" />
      <div className="flex flex-col gap-2 px-1">
        <div className="skeleton h-3 w-1/2" />
        <div className="skeleton h-4 w-3/4" />
        <div className="skeleton h-4 w-1/3" />
      </div>
    </div>
  );
}

/** A responsive grid whose cards stagger in. */
export function ProductGrid({ products, className }: { products: Product[]; className?: string }) {
  return (
    <div className={cn("grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 xl:grid-cols-4", className)}>
      {products.map((product, i) => (
        <motion.div
          key={product.id}
          layout
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: Math.min(i, 8) * 0.05, ease: [0.16, 1, 0.3, 1] }}
        >
          <ProductCard product={product} priority={i < 4} />
        </motion.div>
      ))}
    </div>
  );
}

export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: count }, (_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
}
