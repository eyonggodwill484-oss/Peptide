import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database.types";

export type ProductRow = Database["public"]["Tables"]["products"]["Row"];
export type ProductImageRow =
  Database["public"]["Tables"]["product_images"]["Row"];

export type ProductWithRelations = ProductRow & {
  category: { id: string; name: string; slug: string } | null;
  product_images: ProductImageRow[];
};

export type ProductListFilters = {
  page?: number;
  pageSize?: number;
  search?: string;
  status?: Database["public"]["Tables"]["products"]["Row"]["status"];
  categoryId?: string;
};

export async function getProducts({
  page = 1,
  pageSize = 20,
  search,
  status,
  categoryId,
}: ProductListFilters = {}): Promise<{
  products: ProductWithRelations[];
  total: number;
}> {
  const supabase = await createClient();
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let query = supabase
    .from("products")
    .select(
      "*, category:categories(id, name, slug), product_images(*)",
      { count: "exact" }
    )
    .order("created_at", { ascending: false })
    .range(from, to);

  if (search) {
    query = query.or(`name.ilike.%${search}%,sku.ilike.%${search}%`);
  }
  if (status) {
    query = query.eq("status", status);
  }
  if (categoryId) {
    query = query.eq("category_id", categoryId);
  }

  const { data, error, count } = await query;
  if (error) throw new Error(error.message);

  return {
    products: (data ?? []) as unknown as ProductWithRelations[],
    total: count ?? 0,
  };
}

export async function getProductById(
  id: string
): Promise<ProductWithRelations | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select("*, category:categories(id, name, slug), product_images(*)")
    .eq("id", id)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data as unknown as ProductWithRelations | null;
}

export type ProductOption = {
  id: string;
  name: string;
  sku: string | null;
  price: number;
  discount_price: number | null;
  stock: number;
};

export async function getAllProductsForSelect(): Promise<ProductOption[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select("id, name, sku, price, discount_price, stock")
    .order("name", { ascending: true });

  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function isProductSlugTaken(
  slug: string,
  excludeId?: string
): Promise<boolean> {
  const supabase = await createClient();
  let query = supabase.from("products").select("id").eq("slug", slug);
  if (excludeId) query = query.neq("id", excludeId);

  const { data, error } = await query.maybeSingle();
  if (error) throw new Error(error.message);
  return data !== null;
}
