import type { Metadata } from "next";
import { getAllProductsForSelect } from "@/lib/data/products";
import { ReviewForm } from "@/components/features/reviews/review-form";

export const metadata: Metadata = {
  title: "New review — Wardiere Admin",
};

export default async function NewReviewPage() {
  const products = await getAllProductsForSelect();

  return (
    <div className="grid max-w-2xl gap-6">
      <h1 className="font-heading text-2xl font-medium">New review</h1>
      <ReviewForm products={products} />
    </div>
  );
}
