"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { reviewSchema, type ReviewInput } from "@/schemas/review.schema";

export type ActionResult =
  | { success: true; id: string }
  | { success: false; error: string };

function toReviewRecord(input: ReviewInput) {
  return {
    product_id: input.productId,
    author_name: input.authorName,
    author_email: input.authorEmail || null,
    rating: input.rating,
    title: input.title || null,
    body: input.body,
    status: input.status,
  };
}

export async function createReviewAction(input: ReviewInput): Promise<ActionResult> {
  await requireUser();

  const parsed = reviewSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid review data." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("reviews")
    .insert(toReviewRecord(parsed.data))
    .select("id")
    .single();

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/admin/reviews");
  return { success: true, id: data.id };
}

export async function updateReviewAction(
  id: string,
  input: ReviewInput
): Promise<ActionResult> {
  await requireUser();

  const parsed = reviewSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid review data." };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("reviews")
    .update(toReviewRecord(parsed.data))
    .eq("id", id);

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/admin/reviews");
  revalidatePath(`/admin/reviews/${id}/edit`);
  return { success: true, id };
}

export async function updateReviewStatusAction(
  id: string,
  status: ReviewInput["status"]
): Promise<ActionResult> {
  await requireUser();

  const supabase = await createClient();
  const { error } = await supabase.from("reviews").update({ status }).eq("id", id);

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/admin/reviews");
  return { success: true, id };
}

export async function deleteReviewAction(id: string): Promise<ActionResult> {
  await requireUser();

  const supabase = await createClient();
  const { error } = await supabase.from("reviews").delete().eq("id", id);

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/admin/reviews");
  return { success: true, id };
}
