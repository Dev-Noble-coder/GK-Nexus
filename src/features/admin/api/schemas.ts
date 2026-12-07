import { z } from "zod";

export const settingsSchema = z.object({
  storeName: z.string().trim().min(2, "Add a store name"),
  supportEmail: z.string().email("Enter a valid email"),
  freeShippingOver: z.coerce.number().nonnegative(),
  flatShipping: z.coerce.number().nonnegative(),
  announcement: z.string().trim().max(90, "Keep it under 90 characters"),
  maintenance: z.boolean(),
});
export type Settings = z.infer<typeof settingsSchema>;
