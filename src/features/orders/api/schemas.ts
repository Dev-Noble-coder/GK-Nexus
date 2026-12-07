import { z } from "zod";

export const orderStatuses = ["pending", "processing", "shipped", "delivered", "cancelled"] as const;
export const orderStatusSchema = z.enum(orderStatuses);
export type OrderStatus = z.infer<typeof orderStatusSchema>;

export const orderItemSchema = z.object({
  productId: z.string(),
  name: z.string(),
  image: z.string(),
  price: z.number(),
  qty: z.number(),
  color: z.string().nullable(),
  size: z.string().nullable(),
});
export type OrderItem = z.infer<typeof orderItemSchema>;

export const addressSchema = z.object({
  fullName: z.string(),
  phone: z.string(),
  street: z.string(),
  city: z.string(),
  state: z.string(),
});
export type Address = z.infer<typeof addressSchema>;

export const orderSchema = z.object({
  id: z.string(),
  number: z.string(),
  customer: z.object({ name: z.string(), email: z.string() }),
  items: z.array(orderItemSchema),
  subtotal: z.number(),
  shipping: z.number(),
  total: z.number(),
  status: orderStatusSchema,
  payment: z.enum(["card", "transfer", "delivery"]),
  address: addressSchema,
  createdAt: z.string(),
});
export type Order = z.infer<typeof orderSchema>;
export const orderListSchema = z.array(orderSchema);
