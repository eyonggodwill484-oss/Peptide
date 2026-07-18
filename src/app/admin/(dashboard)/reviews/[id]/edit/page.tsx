import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getReviewById } from "@/lib/data/reviews";
import { getAllProductsForSelect } from "@/lib/data/products";
import { ReviewForm } from "@/components/features/reviews/review-form";
import type { ReviewInput } from "@/schemas/review.schema";

export const metadata: Metadata = {
  title: "Edit review — Wardiere Admin",
};

export default async function EditReviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [review, products] = await Promise.all([
    getReviewById(id),
    getAllProductsForSelect(),
  ]);

  if (!review) notFound();

  const defaultValues: ReviewInput = {
    productId: review.product_id,
    authorName: review.author_name,
    authorEmail: review.author_email ?? "",
    rating: review.rating,
    title: review.title ?? "",
    body: review.body,
    status: review.status,
  };

  return (
    <div className="grid max-w-2xl gap-6">
      <h1 className="font-heading text-2xl font-medium">Edit review</h1>
      <ReviewForm products={products} defaultValues={defaultValues} reviewId={review.id} />
    </div>
  );
}
