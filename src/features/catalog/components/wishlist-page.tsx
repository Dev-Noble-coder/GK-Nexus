import { HeartIcon } from "@phosphor-icons/react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { buttonClass } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { useWishlistStore } from "@/stores/wishlist-store";
import { productsQuery } from "../api/queries";
import { ProductGrid, ProductGridSkeleton } from "./product-card";

export function WishlistPage() {
  const ids = useWishlistStore((s) => s.ids);
  const { data, isPending } = useQuery(productsQuery());
  const products = (data ?? []).filter((p) => ids.includes(p.id) && p.status === "active");

  return (
    <div className="mx-auto flex max-w-[1400px] flex-col gap-8 px-4 pt-6 sm:px-6 lg:px-10">
      <div className="flex flex-col gap-2">
        <h1 className="type-h1">Wishlist</h1>
        <p className="type-body text-fg-caption">Pieces you’ve saved for later. We’ll keep them warm.</p>
      </div>
      {isPending && ids.length > 0 ? (
        <ProductGridSkeleton count={Math.min(ids.length, 4)} />
      ) : products.length === 0 ? (
        <EmptyState
          icon={<HeartIcon />}
          title="Nothing saved yet"
          description="Tap the heart on anything you love and it’ll show up here."
          action={
            <Link to="/shop" className={buttonClass()}>
              Discover products
            </Link>
          }
        />
      ) : (
        <ProductGrid products={products} />
      )}
    </div>
  );
}
