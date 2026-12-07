import { createFileRoute } from "@tanstack/react-router";
import { shopSearchSchema } from "@/features/catalog/api/schemas";
import { ShopPage } from "@/features/catalog/components/shop-page";

export const Route = createFileRoute("/_store/shop")({
  validateSearch: (search) => shopSearchSchema.parse(search),
  component: ShopRoute,
});

function ShopRoute() {
  const search = Route.useSearch();
  return <ShopPage search={search} />;
}
