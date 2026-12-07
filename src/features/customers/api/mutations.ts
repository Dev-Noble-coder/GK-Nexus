import { useMutation, useQueryClient } from "@tanstack/react-query";
import { request } from "@/lib/api";
import { customersTable } from "@/mocks/db";
import { customerKeys } from "./queries";
import { type Customer, customerSchema } from "./schemas";

export function useSetCustomerStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: Customer["status"] }) =>
      request(customerSchema, () => customersTable.setStatus(id, status)),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: customerKeys.all }),
  });
}
