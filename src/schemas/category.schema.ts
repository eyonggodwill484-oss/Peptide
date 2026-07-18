import { z } from "zod";

export const categorySchema = z.object({
  name: z.string().min(1, "Name is required").max(200),
  slug: z
    .string()
    .min(1, "Slug is required")
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use lowercase letters, numbers, and hyphens only"),
  description: z.string().max(500).optional().or(z.literal("")),
  status: z.enum(["active", "inactive"]),
});

export type CategoryInput = z.infer<typeof categorySchema>;
