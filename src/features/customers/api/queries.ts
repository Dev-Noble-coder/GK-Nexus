import { queryOptions } from "@tanstack/react-query";
import { request } from "@/lib/api";
import { customersTable } from "@/mocks/db";
import { customerListSchema } from "./schemas";

export const customerKeys = { all: ["customers"] as const };

export const customersQuery = () =>
  queryOptions({
    queryKey: customerKeys.all,
    queryFn: () => request(customerListSchema, () => customersTable.list()),
  });
