import type { Metadata } from "next";
import { CategoryForm } from "@/components/features/categories/category-form";

export const metadata: Metadata = {
  title: "New category — Wardiere Admin",
};

export default function NewCategoryPage() {
  return (
    <div className="grid max-w-2xl gap-6">
      <h1 className="font-heading text-2xl font-medium">New category</h1>
      <CategoryForm />
    </div>
  );
}
