import { z } from "zod";

export const orderItemInputSchema = z.object({
  productId: z.string().min(1, "Select a product"),
  quantity: z.number().int("Quantity must be a whole number").min(1, "Quantity must be at least 1"),
});

export const createOrderSchema = z.object({
  customerId: z.string().min(1, "Select a customer"),
  items: z.array(orderItemInputSchema).min(1, "Add at least one product"),
  shippingFee: z.number().min(0, "Shipping fee must be 0 or more"),
  useCustomerAddress: z.boolean(),
  notes: z.string().max(1000).optional().or(z.literal("")),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;

export const orderStatusSchema = z.enum([
  "pending",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
  "refunded",
]);

export const paymentStatusSchema = z.enum(["pending", "paid", "failed", "refunded"]);

export const updateOrderSchema = z.object({
  status: orderStatusSchema,
  paymentStatus: paymentStatusSchema,
  shippingFee: z.number().min(0, "Shipping fee must be 0 or more"),
  notes: z.string().max(1000).optional().or(z.literal("")),
});

export type UpdateOrderInput = z.infer<typeof updateOrderSchema>;
