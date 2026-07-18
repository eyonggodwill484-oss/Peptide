"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { uploadImage, deleteImages } from "@/lib/cloudinary";
import { productSchema, type ProductInput } from "@/schemas/product.schema";
import { imageFileSchema } from "@/schemas/image.schema";
import { isProductSlugTaken } from "@/lib/data/products";

export type ActionResult =
  | { success: true; id: string }
  | { success: false; error: string };

function toProductRecord(input: ProductInput) {
  return {
    name: input.name,
    slug: input.slug,
    short_description: input.shortDescription || null,
    description: input.description || null,
    price: input.price,
    discount_price: input.discountPrice ?? null,
    sku: input.sku || null,
    brand: input.brand || null,
    stock: input.stock,
    featured: input.featured,
    best_seller: input.bestSeller,
    status: input.status,
    category_id: input.categoryId,
  };
}

export async function createProductAction(
  input: ProductInput
): Promise<ActionResult> {
  await requireUser();

  const parsed = productSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid product data." };
  }

  if (await isProductSlugTaken(parsed.data.slug)) {
    return { success: false, error: "That slug is already in use." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .insert(toProductRecord(parsed.data))
    .select("id")
    .single();

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/admin/products");
  return { success: true, id: data.id };
}

export async function updateProductAction(
  id: string,
  input: ProductInput
): Promise<ActionResult> {
  await requireUser();

  const parsed = productSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid product data." };
  }

  if (await isProductSlugTaken(parsed.data.slug, id)) {
    return { success: false, error: "That slug is already in use." };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("products")
    .update(toProductRecord(parsed.data))
    .eq("id", id);

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/admin/products");
  revalidatePath(`/admin/products/${id}/edit`);
  return { success: true, id };
}

export async function deleteProductAction(id: string): Promise<ActionResult> {
  await requireUser();

  const supabase = await createClient();
  const { data: images } = await supabase
    .from("product_images")
    .select("public_id")
    .eq("product_id", id);

  if (images && images.length > 0) {
    await deleteImages(images.map((img) => img.public_id));
  }

  const { error } = await supabase.from("products").delete().eq("id", id);
  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/admin/products");
  return { success: true, id };
}

export async function uploadProductImagesAction(
  productId: string,
  formData: FormData
): Promise<ActionResult> {
  await requireUser();

  const files = formData.getAll("images").filter((f): f is File => f instanceof File && f.size > 0);
  if (files.length === 0) {
    return { success: false, error: "No images selected." };
  }

  for (const file of files) {
    const parsed = imageFileSchema.safeParse(file);
    if (!parsed.success) {
      return { success: false, error: `${file.name}: ${parsed.error.issues[0]?.message}` };
    }
  }

  const supabase = await createClient();

  try {
    const uploaded = await Promise.all(
      files.map((file) => uploadImage(file, `bno/products/${productId}`))
    );

    const { error } = await supabase.from("product_images").insert(
      uploaded.map((img) => ({
        product_id: productId,
        image_url: img.url,
        public_id: img.publicId,
      }))
    );

    if (error) {
      await deleteImages(uploaded.map((img) => img.publicId));
      return { success: false, error: error.message };
    }
  } catch {
    return { success: false, error: "Image upload failed. Try again." };
  }

  revalidatePath(`/admin/products/${productId}/edit`);
  return { success: true, id: productId };
}

export async function deleteProductImageAction(
  imageId: string
): Promise<ActionResult> {
  await requireUser();

  const supabase = await createClient();
  const { data: image, error: fetchError } = await supabase
    .from("product_images")
    .select("id, product_id, public_id")
    .eq("id", imageId)
    .single();

  if (fetchError || !image) {
    return { success: false, error: "Image not found." };
  }

  await deleteImages([image.public_id]);

  const { error } = await supabase
    .from("product_images")
    .delete()
    .eq("id", imageId);

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath(`/admin/products/${image.product_id}/edit`);
  return { success: true, id: image.product_id };
}
