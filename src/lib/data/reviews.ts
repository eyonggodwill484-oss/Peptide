import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database.types";

export type ReviewRow = Database["public"]["Tables"]["reviews"]["Row"];

export type ReviewWithRelations = ReviewRow & {
  product: { id: string; name: string } | null;
};

export type ReviewListFilters = {
  page?: number;
  pageSize?: number;
  status?: ReviewRow["status"];
  productId?: string;
};

export async function getReviews({
  page = 1,
  pageSize = 20,
  status,
  productId,
}: ReviewListFilters = {}): Promise<{ reviews: ReviewWithRelations[]; total: number }> {
  const supabase = await createClient();
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let query = supabase
    .from("reviews")
    .select("*, product:products(id, name)", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(from, to);

  if (status) {
    query = query.eq("status", status);
  }
  if (productId) {
    query = query.eq("product_id", productId);
  }

  const { data, error, count } = await query;
  if (error) throw new Error(error.message);

  return {
    reviews: (data ?? []) as unknown as ReviewWithRelations[],
    total: count ?? 0,
  };
}

export async function getReviewById(id: string): Promise<ReviewWithRelations | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("reviews")
    .select("*, product:products(id, name)")
    .eq("id", id)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data as unknown as ReviewWithRelations | null;
}

export async function getPendingReviewCount(): Promise<number> {
  const supabase = await createClient();
  const { count, error } = await supabase
    .from("reviews")
    .select("*", { count: "exact", head: true })
    .eq("status", "pending");

  if (error) throw new Error(error.message);
  return count ?? 0;
}
