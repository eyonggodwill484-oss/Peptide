import { z } from "zod";

export const productSchema = z
  .object({
    name: z.string().min(1, "Name is required").max(200),
    slug: z
      .string()
      .min(1, "Slug is required")
      .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use lowercase letters, numbers, and hyphens only"),
    shortDescription: z.string().max(300).optional().or(z.literal("")),
    description: z.string().optional().or(z.literal("")),
    price: z.number({ error: "Price is required" }).min(0, "Price must be 0 or more"),
    discountPrice: z.number().min(0).optional(),
    sku: z.string().max(100).optional().or(z.literal("")),
    brand: z.string().max(120).optional().or(z.literal("")),
    stock: z.number().int("Stock must be a whole number").min(0, "Stock must be 0 or more"),
    featured: z.boolean(),
    bestSeller: z.boolean(),
    status: z.enum(["draft", "published"]),
    categoryId: z.string().min(1, "Category is required"),
  })
  .refine(
    (data) =>
      data.discountPrice === undefined || data.discountPrice <= data.price,
    {
      message: "Discount price must be less than or equal to price",
      path: ["discountPrice"],
    }
  );

export type ProductInput = z.infer<typeof productSchema>;
