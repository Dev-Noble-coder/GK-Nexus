import { queryOptions } from "@tanstack/react-query";
import { request } from "@/lib/api";
import { ordersTable } from "@/mocks/db";
import { orderListSchema } from "./schemas";

export const orderKeys = {
  all: ["orders"] as const,
  mine: (email: string) => ["orders", "mine", email] as const,
};

export const ordersQuery = () =>
  queryOptions({
    queryKey: orderKeys.all,
    queryFn: () => request(orderListSchema, () => ordersTable.list()),
  });

export const myOrdersQuery = (email: string) =>
  queryOptions({
    queryKey: orderKeys.mine(email),
    queryFn: () => request(orderListSchema, () => ordersTable.byEmail(email)),
  });
