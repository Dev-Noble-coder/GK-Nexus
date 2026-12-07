import { z } from "zod";

export const customerSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  city: z.string(),
  orders: z.number(),
  spent: z.number(),
  lastOrderAt: z.string().nullable(),
  joinedAt: z.string(),
  status: z.enum(["active", "vip", "blocked"]),
});
export type Customer = z.infer<typeof customerSchema>;
export const customerListSchema = z.array(customerSchema);
