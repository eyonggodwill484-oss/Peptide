import type { Metadata } from "next";
import { getAllCategories } from "@/lib/data/categories";
import { ProductForm } from "@/components/features/products/product-form";

export const metadata: Metadata = {
  title: "New product — Wardiere Admin",
};

export default async function NewProductPage() {
  const categories = await getAllCategories();

  return (
    <div className="grid max-w-3xl gap-6">
      <h1 className="font-heading text-2xl font-medium">New product</h1>
      <ProductForm categories={categories} />
    </div>
  );
}
