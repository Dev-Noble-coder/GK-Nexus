import { createFileRoute } from "@tanstack/react-router";
import { ProductPage } from "@/features/catalog/components/product-page";

export const Route = createFileRoute("/_store/products/$slug")({
  component: ProductRoute,
});

function ProductRoute() {
  const { slug } = Route.useParams();
  return <ProductPage key={slug} slug={slug} />;
}
