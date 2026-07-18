import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCategoryById } from "@/lib/data/categories";
import { CategoryForm } from "@/components/features/categories/category-form";
import { CategoryImageManager } from "@/components/features/categories/category-image-manager";
import type { CategoryInput } from "@/schemas/category.schema";

export const metadata: Metadata = {
  title: "Edit category — Wardiere Admin",
};

export default async function EditCategoryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const category = await getCategoryById(id);

  if (!category) notFound();

  const defaultValues: CategoryInput = {
    name: category.name,
    slug: category.slug,
    description: category.description ?? "",
    status: category.status,
  };

  return (
    <div className="grid max-w-2xl gap-8">
      <h1 className="font-heading text-2xl font-medium">Edit category</h1>

      <CategoryForm defaultValues={defaultValues} categoryId={category.id} />

      <div className="grid gap-3">
        <h2 className="font-heading text-lg font-medium">Image</h2>
        <CategoryImageManager categoryId={category.id} image={category.image} />
      </div>
    </div>
  );
}
