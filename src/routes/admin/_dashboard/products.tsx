import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { AdminProducts } from "@/features/admin/components/admin-products";

export const Route = createFileRoute("/admin/_dashboard/products")({
  validateSearch: (search) => z.object({ edit: z.string().optional().catch(undefined) }).parse(search),
  component: ProductsRoute,
});

function ProductsRoute() {
  const { edit } = Route.useSearch();
  return <AdminProducts editId={edit} />;
}
