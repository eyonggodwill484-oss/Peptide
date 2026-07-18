"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { X, Upload } from "lucide-react";
import { toast } from "sonner";
import {
  deleteProductImageAction,
  uploadProductImagesAction,
} from "@/actions/product.actions";
import { getOptimizedImageUrl } from "@/lib/cloudinary-url";
import type { ProductImageRow } from "@/lib/data/products";

type ProductImageManagerProps = {
  productId: string;
  images: ProductImageRow[];
};

export function ProductImageManager({ productId, images }: ProductImageManagerProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  async function handleFilesSelected(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const formData = new FormData();
    for (const file of Array.from(files)) {
      formData.append("images", file);
    }

    setIsUploading(true);
    const result = await uploadProductImagesAction(productId, formData);
    setIsUploading(false);
    if (fileInputRef.current) fileInputRef.current.value = "";

    if (!result.success) {
      toast.error(result.error);
      return;
    }

    toast.success("Images uploaded.");
    router.refresh();
  }

  async function handleDelete(imageId: string) {
    setDeletingId(imageId);
    const result = await deleteProductImageAction(imageId);
    setDeletingId(null);

    if (!result.success) {
      toast.error(result.error);
      return;
    }

    router.refresh();
  }

  return (
    <div className="grid gap-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {images.map((image) => (
          <div
            key={image.id}
            className="group relative aspect-square overflow-hidden rounded-lg ring-1 ring-foreground/10"
          >
            <Image
              src={getOptimizedImageUrl(image.image_url, { width: 300, height: 300 })}
              alt=""
              fill
              className="object-cover"
              sizes="200px"
            />
            <button
              type="button"
              onClick={() => handleDelete(image.id)}
              disabled={deletingId === image.id}
              className="absolute top-1.5 right-1.5 rounded-full bg-background/90 p-1 opacity-0 shadow-sm ring-1 ring-foreground/10 transition-opacity group-hover:opacity-100 disabled:opacity-50"
              aria-label="Delete image"
            >
              <X className="size-3.5" />
            </button>
          </div>
        ))}

        <label className="flex aspect-square cursor-pointer flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed text-muted-foreground transition-colors hover:border-ring hover:text-foreground">
          <Upload className="size-5" />
          <span className="text-xs">{isUploading ? "Uploading…" : "Add images"}</span>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            multiple
            className="hidden"
            disabled={isUploading}
            onChange={handleFilesSelected}
          />
        </label>
      </div>
    </div>
  );
}
