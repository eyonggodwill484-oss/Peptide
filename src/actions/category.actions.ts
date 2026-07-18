"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { uploadImage, deleteImage, extractPublicId } from "@/lib/cloudinary";
import { categorySchema, type CategoryInput } from "@/schemas/category.schema";
import { imageFileSchema } from "@/schemas/image.schema";
import { isCategorySlugTaken, getProductCountByCategory } from "@/lib/data/categories";

export type ActionResult =
  | { success: true; id: string }
  | { success: false; error: string };

function toCategoryRecord(input: CategoryInput) {
  return {
    name: input.name,
    slug: input.slug,
    description: input.description || null,
    status: input.status,
  };
}

export async function createCategoryAction(
  input: CategoryInput
): Promise<ActionResult> {
  await requireUser();

  const parsed = categorySchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid category data." };
  }

  if (await isCategorySlugTaken(parsed.data.slug)) {
    return { success: false, error: "That slug is already in use." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("categories")
    .insert(toCategoryRecord(parsed.data))
    .select("id")
    .single();

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/admin/categories");
  return { success: true, id: data.id };
}

export async function updateCategoryAction(
  id: string,
  input: CategoryInput
): Promise<ActionResult> {
  await requireUser();

  const parsed = categorySchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid category data." };
  }

  if (await isCategorySlugTaken(parsed.data.slug, id)) {
    return { success: false, error: "That slug is already in use." };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("categories")
    .update(toCategoryRecord(parsed.data))
    .eq("id", id);

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/admin/categories");
  revalidatePath(`/admin/categories/${id}/edit`);
  return { success: true, id };
}

export async function deleteCategoryAction(id: string): Promise<ActionResult> {
  await requireUser();

  const productCount = await getProductCountByCategory(id);
  if (productCount > 0) {
    return {
      success: false,
      error: `Can't delete: ${productCount} product${productCount === 1 ? "" : "s"} still use this category.`,
    };
  }

  const supabase = await createClient();
  const { data: category } = await supabase
    .from("categories")
    .select("image")
    .eq("id", id)
    .single();

  if (category?.image) {
    const publicId = extractPublicId(category.image);
    if (publicId) await deleteImage(publicId);
  }

  const { error } = await supabase.from("categories").delete().eq("id", id);
  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/admin/categories");
  return { success: true, id };
}

export async function uploadCategoryImageAction(
  categoryId: string,
  formData: FormData
): Promise<ActionResult> {
  await requireUser();

  const file = formData.get("image");
  if (!(file instanceof File) || file.size === 0) {
    return { success: false, error: "No image selected." };
  }

  const parsed = imageFileSchema.safeParse(file);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid image." };
  }

  const supabase = await createClient();
  const { data: existing } = await supabase
    .from("categories")
    .select("image")
    .eq("id", categoryId)
    .single();

  try {
    const uploaded = await uploadImage(file, "wardiere/categories");

    const { error } = await supabase
      .from("categories")
      .update({ image: uploaded.url })
      .eq("id", categoryId);

    if (error) {
      await deleteImage(uploaded.publicId);
      return { success: false, error: error.message };
    }

    if (existing?.image) {
      const previousPublicId = extractPublicId(existing.image);
      if (previousPublicId) await deleteImage(previousPublicId);
    }
  } catch {
    return { success: false, error: "Image upload failed. Try again." };
  }

  revalidatePath(`/admin/categories/${categoryId}/edit`);
  return { success: true, id: categoryId };
}

export async function deleteCategoryImageAction(
  categoryId: string
): Promise<ActionResult> {
  await requireUser();

  const supabase = await createClient();
  const { data: category, error: fetchError } = await supabase
    .from("categories")
    .select("image")
    .eq("id", categoryId)
    .single();

  if (fetchError || !category) {
    return { success: false, error: "Category not found." };
  }

  if (category.image) {
    const publicId = extractPublicId(category.image);
    if (publicId) await deleteImage(publicId);
  }

  const { error } = await supabase
    .from("categories")
    .update({ image: null })
    .eq("id", categoryId);

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath(`/admin/categories/${categoryId}/edit`);
  return { success: true, id: categoryId };
}
