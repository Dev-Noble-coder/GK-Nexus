import { queryOptions } from "@tanstack/react-query";
import { request } from "@/lib/api";
import { productsTable } from "@/mocks/db";
import { productListSchema, productSchema } from "./schemas";

export const productKeys = {
  all: ["products"] as const,
  detail: (slug: string) => ["products", slug] as const,
};

/** Every product, drafts included (the storefront filters drafts out). */
export const productsQuery = () =>
  queryOptions({
    queryKey: productKeys.all,
    queryFn: () => request(productListSchema, () => productsTable.list()),
  });

export const productQuery = (slug: string) =>
  queryOptions({
    queryKey: productKeys.detail(slug),
    queryFn: () => request(productSchema.nullable(), () => productsTable.bySlug(slug)),
  });
