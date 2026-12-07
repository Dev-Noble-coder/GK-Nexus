import { useMutation, useQueryClient } from "@tanstack/react-query";
import { productKeys } from "@/features/catalog/api/queries";
import { customerKeys } from "@/features/customers/api/queries";
import { request } from "@/lib/api";
import { ordersTable } from "@/mocks/db";
import { orderKeys } from "./queries";
import { type Order, type OrderStatus, orderSchema } from "./schemas";

export type PlaceOrderInput = Omit<Order, "id" | "number" | "createdAt" | "status">;

export function usePlaceOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: PlaceOrderInput) => request(orderSchema, () => ordersTable.create(input)),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: orderKeys.all });
      void queryClient.invalidateQueries({ queryKey: productKeys.all });
      void queryClient.invalidateQueries({ queryKey: customerKeys.all });
    },
  });
}

export function useSetOrderStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: OrderStatus }) =>
      request(orderSchema, () => ordersTable.setStatus(id, status)),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: orderKeys.all }),
  });
}
