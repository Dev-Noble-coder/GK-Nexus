import { useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { request } from "@/lib/api";
import { productsTable } from "@/mocks/db";
import { productKeys } from "./queries";
import { type ProductInput, productSchema } from "./schemas";

function useInvalidateProducts() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: productKeys.all });
}

export function useCreateProduct() {
  const onSuccess = useInvalidateProducts();
  return useMutation({
    mutationFn: (input: ProductInput) => request(productSchema, () => productsTable.create(input)),
    onSuccess,
  });
}

export function useUpdateProduct() {
  const onSuccess = useInvalidateProducts();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: Partial<ProductInput> }) =>
      request(productSchema, () => productsTable.update(id, input)),
    onSuccess,
  });
}

export function useDeleteProduct() {
  const onSuccess = useInvalidateProducts();
  return useMutation({
    mutationFn: (id: string) => request(z.object({ id: z.string() }), () => productsTable.remove(id)),
    onSuccess,
  });
}
