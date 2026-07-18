import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database.types";

export type OrderRow = Database["public"]["Tables"]["orders"]["Row"];
export type OrderItemRow = Database["public"]["Tables"]["order_items"]["Row"];

export type OrderWithRelations = OrderRow & {
  customer: { id: string; full_name: string; email: string } | null;
  order_items: OrderItemRow[];
};

export type OrderListFilters = {
  page?: number;
  pageSize?: number;
  search?: string;
  status?: OrderRow["status"];
  paymentStatus?: OrderRow["payment_status"];
};

export async function getOrders({
  page = 1,
  pageSize = 20,
  search,
  status,
  paymentStatus,
}: OrderListFilters = {}): Promise<{ orders: OrderWithRelations[]; total: number }> {
  const supabase = await createClient();
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let query = supabase
    .from("orders")
    .select(
      "*, customer:customers(id, full_name, email), order_items(*)",
      { count: "exact" }
    )
    .order("created_at", { ascending: false })
    .range(from, to);

  if (search) {
    query = query.ilike("order_number", `%${search}%`);
  }
  if (status) {
    query = query.eq("status", status);
  }
  if (paymentStatus) {
    query = query.eq("payment_status", paymentStatus);
  }

  const { data, error, count } = await query;
  if (error) throw new Error(error.message);

  return {
    orders: (data ?? []) as unknown as OrderWithRelations[],
    total: count ?? 0,
  };
}

export async function getOrderById(id: string): Promise<OrderWithRelations | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("orders")
    .select("*, customer:customers(id, full_name, email), order_items(*)")
    .eq("id", id)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data as unknown as OrderWithRelations | null;
}

export async function getRecentOrders(limit = 5): Promise<OrderWithRelations[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("orders")
    .select("*, customer:customers(id, full_name, email), order_items(*)")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) throw new Error(error.message);
  return (data ?? []) as unknown as OrderWithRelations[];
}

export async function getOrderStats(): Promise<{
  total: number;
  pending: number;
  revenue: number;
}> {
  const supabase = await createClient();
  const [{ count: total }, { count: pending }, { data: paidOrders }] = await Promise.all([
    supabase.from("orders").select("*", { count: "exact", head: true }),
    supabase.from("orders").select("*", { count: "exact", head: true }).eq("status", "pending"),
    supabase.from("orders").select("total").eq("payment_status", "paid"),
  ]);

  const revenue = (paidOrders ?? []).reduce((sum, o) => sum + Number(o.total), 0);

  return { total: total ?? 0, pending: pending ?? 0, revenue };
}
