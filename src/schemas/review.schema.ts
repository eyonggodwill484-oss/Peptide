import { z } from "zod";

export const reviewSchema = z.object({
  productId: z.string().min(1, "Select a product"),
  authorName: z.string().min(1, "Author name is required").max(120),
  authorEmail: z.string().email("Enter a valid email").optional().or(z.literal("")),
  rating: z.number().int().min(1, "Rating is required").max(5),
  title: z.string().max(150).optional().or(z.literal("")),
  body: z.string().min(1, "Review body is required").max(2000),
  status: z.enum(["pending", "approved", "rejected"]),
});

export type ReviewInput = z.infer<typeof reviewSchema>;
