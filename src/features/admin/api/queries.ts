import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";
import { request } from "@/lib/api";
import { z } from "zod";
import { resetDb, settingsTable } from "@/mocks/db";
import { type Settings, settingsSchema } from "./schemas";

export const settingsKeys = { all: ["settings"] as const };

/** The store's settings; the storefront reads them too (announcement bar, shipping). */
export const settingsQuery = () =>
  queryOptions({
    queryKey: settingsKeys.all,
    queryFn: () => request(settingsSchema, () => settingsTable.get()),
    staleTime: Infinity,
  });

export function useUpdateSettings() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: Settings) => request(settingsSchema, () => settingsTable.update(input)),
    onSuccess: (data) => queryClient.setQueryData(settingsKeys.all, data),
  });
}

/** Put products, orders, customers and settings back to the seed. */
export function useResetDemoData() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => request(z.object({ ok: z.boolean() }), () => (resetDb(), { ok: true })),
    onSuccess: () => queryClient.invalidateQueries(),
  });
}
