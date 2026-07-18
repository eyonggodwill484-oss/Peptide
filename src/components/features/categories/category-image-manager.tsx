"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { X, Upload } from "lucide-react";
import { toast } from "sonner";
import {
  deleteCategoryImageAction,
  uploadCategoryImageAction,
} from "@/actions/category.actions";
import { getOptimizedImageUrl } from "@/lib/cloudinary-url";

type CategoryImageManagerProps = {
  categoryId: string;
  image: string | null;
};

export function CategoryImageManager({ categoryId, image }: CategoryImageManagerProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  async function handleFileSelected(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("image", file);

    setIsUploading(true);
    const result = await uploadCategoryImageAction(categoryId, formData);
    setIsUploading(false);
    if (fileInputRef.current) fileInputRef.current.value = "";

    if (!result.success) {
      toast.error(result.error);
      return;
    }

    toast.success("Image uploaded.");
    router.refresh();
  }

  async function handleDelete() {
    setIsDeleting(true);
    const result = await deleteCategoryImageAction(categoryId);
    setIsDeleting(false);

    if (!result.success) {
      toast.error(result.error);
      return;
    }

    router.refresh();
  }

  return (
    <div className="w-40">
      {image ? (
        <div className="group relative aspect-square overflow-hidden rounded-lg ring-1 ring-foreground/10">
          <Image
            src={getOptimizedImageUrl(image, { width: 320, height: 320 })}
            alt=""
            fill
            className="object-cover"
            sizes="160px"
          />
          <button
            type="button"
            onClick={handleDelete}
            disabled={isDeleting}
            className="absolute top-1.5 right-1.5 rounded-full bg-background/90 p-1 opacity-0 shadow-sm ring-1 ring-foreground/10 transition-opacity group-hover:opacity-100 disabled:opacity-50"
            aria-label="Delete image"
          >
            <X className="size-3.5" />
          </button>
        </div>
      ) : (
        <label className="flex aspect-square cursor-pointer flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed text-muted-foreground transition-colors hover:border-primary hover:text-primary">
          <Upload className="size-5" />
          <span className="text-xs">{isUploading ? "Uploading…" : "Add image"}</span>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            className="hidden"
            disabled={isUploading}
            onChange={handleFileSelected}
          />
        </label>
      )}
    </div>
  );
}
