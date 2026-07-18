"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { customerSchema, type CustomerInput } from "@/schemas/customer.schema";
import { isCustomerEmailTaken, getOrderCountByCustomer } from "@/lib/data/customers";

export type ActionResult =
  | { success: true; id: string }
  | { success: false; error: string };

function toCustomerRecord(input: CustomerInput) {
  return {
    full_name: input.fullName,
    email: input.email,
    phone: input.phone || null,
    address_line1: input.addressLine1 || null,
    address_line2: input.addressLine2 || null,
    city: input.city || null,
    state: input.state || null,
    postal_code: input.postalCode || null,
    country: input.country || null,
    notes: input.notes || null,
  };
}

export async function createCustomerAction(
  input: CustomerInput
): Promise<ActionResult> {
  await requireUser();

  const parsed = customerSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid customer data." };
  }

  if (await isCustomerEmailTaken(parsed.data.email)) {
    return { success: false, error: "A customer with that email already exists." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("customers")
    .insert(toCustomerRecord(parsed.data))
    .select("id")
    .single();

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/admin/customers");
  return { success: true, id: data.id };
}

export async function updateCustomerAction(
  id: string,
  input: CustomerInput
): Promise<ActionResult> {
  await requireUser();

  const parsed = customerSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid customer data." };
  }

  if (await isCustomerEmailTaken(parsed.data.email, id)) {
    return { success: false, error: "A customer with that email already exists." };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("customers")
    .update(toCustomerRecord(parsed.data))
    .eq("id", id);

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/admin/customers");
  revalidatePath(`/admin/customers/${id}/edit`);
  return { success: true, id };
}

export async function deleteCustomerAction(id: string): Promise<ActionResult> {
  await requireUser();

  const orderCount = await getOrderCountByCustomer(id);
  if (orderCount > 0) {
    return {
      success: false,
      error: `Can't delete: ${orderCount} order${orderCount === 1 ? "" : "s"} reference this customer.`,
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("customers").delete().eq("id", id);
  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/admin/customers");
  return { success: true, id };
}
