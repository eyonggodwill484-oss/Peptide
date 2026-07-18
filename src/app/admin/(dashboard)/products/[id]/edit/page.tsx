import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProductById } from "@/lib/data/products";
import { getAllCategories } from "@/lib/data/categories";
import { ProductForm } from "@/components/features/products/product-form";
import { ProductImageManager } from "@/components/features/products/product-image-manager";
import type { ProductInput } from "@/schemas/product.schema";

export const metadata: Metadata = {
  title: "Edit product — Wardiere Admin",
};

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [product, categories] = await Promise.all([
    getProductById(id),
    getAllCategories(),
  ]);

  if (!product) notFound();

  const defaultValues: ProductInput = {
    name: product.name,
    slug: product.slug,
    shortDescription: product.short_description ?? "",
    description: product.description ?? "",
    price: product.price,
    discountPrice: product.discount_price ?? undefined,
    sku: product.sku ?? "",
    brand: product.brand ?? "",
    stock: product.stock,
    featured: product.featured,
    bestSeller: product.best_seller,
    status: product.status,
    categoryId: product.category_id,
  };

  return (
    <div className="grid max-w-3xl gap-8">
      <h1 className="font-heading text-2xl font-medium">Edit product</h1>

      <ProductForm categories={categories} defaultValues={defaultValues} productId={product.id} />

      <div className="grid gap-3">
        <h2 className="font-heading text-lg font-medium">Images</h2>
        <ProductImageManager productId={product.id} images={product.product_images} />
      </div>
    </div>
  );
}
