import { z } from "zod";

export const categoryIds = [
  "audio",
  "wearables",
  "footwear",
  "apparel",
  "bags",
  "beauty",
  "lifestyle",
] as const;

export const categorySchema = z.enum(categoryIds);
export type Category = z.infer<typeof categorySchema>;

export const productTagSchema = z.enum(["new", "bestseller", "sale", "limited"]);
export type ProductTag = z.infer<typeof productTagSchema>;

export const productSchema = z.object({
  id: z.string(),
  slug: z.string(),
  name: z.string(),
  brand: z.string(),
  category: categorySchema,
  price: z.number(),
  compareAt: z.number().nullable(),
  rating: z.number(),
  reviews: z.number(),
  stock: z.number(),
  image: z.string(),
  gallery: z.array(z.string()),
  colors: z.array(z.object({ name: z.string(), hex: z.string() })),
  sizes: z.array(z.string()),
  description: z.string(),
  highlights: z.array(z.string()),
  tags: z.array(productTagSchema),
  status: z.enum(["active", "draft"]),
  sold: z.number(),
  createdAt: z.string(),
});
export type Product = z.infer<typeof productSchema>;

export const productListSchema = z.array(productSchema);

/** What the admin's product form sends. */
export const productInputSchema = z.object({
  name: z.string().trim().min(2, "Give the product a name"),
  brand: z.string().trim().min(1, "Add a brand"),
  category: categorySchema,
  price: z.coerce.number().positive("Price must be more than 0"),
  compareAt: z.coerce.number().nonnegative().nullable(),
  stock: z.coerce.number().int().nonnegative("Stock can’t be negative"),
  image: z.string().url("Paste an image URL"),
  description: z.string().trim().min(10, "Write at least a sentence"),
  status: z.enum(["active", "draft"]),
  tags: z.array(productTagSchema),
});
export type ProductInput = z.infer<typeof productInputSchema>;

export const sortOptions = {
  featured: "Featured",
  newest: "Newest",
  "price-asc": "Price: low to high",
  "price-desc": "Price: high to low",
  rating: "Top rated",
} as const;
export type SortOption = keyof typeof sortOptions;

export const shopSearchSchema = z.object({
  category: categorySchema.optional().catch(undefined),
  q: z.string().optional().catch(undefined),
  sort: z.enum(Object.keys(sortOptions) as [SortOption, ...SortOption[]]).optional().catch(undefined),
  tag: productTagSchema.optional().catch(undefined),
});
export type ShopSearch = z.infer<typeof shopSearchSchema>;
