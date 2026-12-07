import { createFileRoute } from "@tanstack/react-router";
import { WishlistPage } from "@/features/catalog/components/wishlist-page";

export const Route = createFileRoute("/_store/wishlist")({ component: WishlistPage });
