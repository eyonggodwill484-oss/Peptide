"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import {
  createOrderSchema,
  updateOrderSchema,
  type CreateOrderInput,
  type UpdateOrderInput,
} from "@/schemas/order.schema";
import { getCustomerById } from "@/lib/data/customers";
import type { ShippingAddress } from "@/types/database.types";

export type ActionResult =
  | { success: true; id: string }
  | { success: false; error: string };

export async function createOrderAction(
  input: CreateOrderInput
): Promise<ActionResult> {
  await requireUser();

  const parsed = createOrderSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid order data." };
  }

  const { customerId, items, shippingFee, useCustomerAddress, notes } = parsed.data;

  const customer = await getCustomerById(customerId);
  if (!customer) {
    return { success: false, error: "Customer not found." };
  }

  const supabase = await createClient();

  const productIds = [...new Set(items.map((item) => item.productId))];
  const { data: products, error: productsError } = await supabase
    .from("products")
    .select("id, name, price, discount_price, stock")
    .in("id", productIds);

  if (productsError) {
    return { success: false, error: productsError.message };
  }

  const productById = new Map((products ?? []).map((p) => [p.id, p]));
  for (const item of items) {
    const product = productById.get(item.productId);
    if (!product) {
      return { success: false, error: "One of the selected products no longer exists." };
    }
    if (product.stock < item.quantity) {
      return {
        success: false,
        error: `${product.name} only has ${product.stock} in stock.`,
      };
    }
  }

  const lineItems = items.map((item) => {
    const product = productById.get(item.productId)!;
    const unitPrice = product.discount_price ?? product.price;
    return {
      product_id: product.id,
      product_name: product.name,
      unit_price: unitPrice,
      quantity: item.quantity,
      line_total: Math.round(unitPrice * item.quantity * 100) / 100,
    };
  });

  const subtotal = Math.round(lineItems.reduce((sum, li) => sum + li.line_total, 0) * 100) / 100;
  const total = Math.round((subtotal + shippingFee) * 100) / 100;

  const shippingAddress: ShippingAddress | null = useCustomerAddress
    ? {
        name: customer.full_name,
        addressLine1: customer.address_line1 ?? "",
        addressLine2: customer.address_line2,
        city: customer.city ?? "",
        state: customer.state,
        postalCode: customer.postal_code ?? "",
        country: customer.country ?? "",
        phone: customer.phone,
      }
    : null;

  const { data: order, error: orderError } = await supabase
    .from("orders")
    .insert({
      customer_id: customerId,
      subtotal,
      shipping_fee: shippingFee,
      total,
      shipping_address: shippingAddress,
      notes: notes || null,
    })
    .select("id")
    .single();

  if (orderError) {
    return { success: false, error: orderError.message };
  }

  const { error: itemsError } = await supabase
    .from("order_items")
    .insert(lineItems.map((li) => ({ ...li, order_id: order.id })));

  if (itemsError) {
    await supabase.from("orders").delete().eq("id", order.id);
    return { success: false, error: itemsError.message };
  }

  await Promise.all(
    items.map((item) => {
      const product = productById.get(item.productId)!;
      return supabase
        .from("products")
        .update({ stock: product.stock - item.quantity })
        .eq("id", item.productId);
    })
  );

  revalidatePath("/admin/orders");
  return { success: true, id: order.id };
}

export async function updateOrderAction(
  id: string,
  input: UpdateOrderInput
): Promise<ActionResult> {
  await requireUser();

  const parsed = updateOrderSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid order data." };
  }

  const supabase = await createClient();
  const { data: existing, error: fetchError } = await supabase
    .from("orders")
    .select("subtotal")
    .eq("id", id)
    .single();

  if (fetchError || !existing) {
    return { success: false, error: "Order not found." };
  }

  const total = Math.round((Number(existing.subtotal) + parsed.data.shippingFee) * 100) / 100;

  const { error } = await supabase
    .from("orders")
    .update({
      status: parsed.data.status,
      payment_status: parsed.data.paymentStatus,
      shipping_fee: parsed.data.shippingFee,
      notes: parsed.data.notes || null,
      total,
    })
    .eq("id", id);

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${id}`);
  return { success: true, id };
}

export async function deleteOrderAction(id: string): Promise<ActionResult> {
  await requireUser();

  const supabase = await createClient();
  const { error } = await supabase.from("orders").delete().eq("id", id);
  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/admin/orders");
  return { success: true, id };
}
