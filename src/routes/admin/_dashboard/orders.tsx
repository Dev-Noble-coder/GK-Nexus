import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { AdminOrders } from "@/features/admin/components/admin-orders";
import { orderStatusSchema } from "@/features/orders/api/schemas";

const searchSchema = z.object({
  status: orderStatusSchema.optional().catch(undefined),
  open: z.string().optional().catch(undefined),
});

export const Route = createFileRoute("/admin/_dashboard/orders")({
  validateSearch: (search) => searchSchema.parse(search),
  component: OrdersRoute,
});

function OrdersRoute() {
  const { status, open } = Route.useSearch();
  return <AdminOrders status={status} open={open} />;
}
