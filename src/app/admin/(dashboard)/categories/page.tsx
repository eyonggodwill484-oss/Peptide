import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { Plus, ImageOff } from "lucide-react";
import { getAllCategories, getProductCountByCategory } from "@/lib/data/categories";
import { getOptimizedImageUrl } from "@/lib/cloudinary-url";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { DeleteCategoryButton } from "@/components/features/categories/delete-category-button";

export const metadata: Metadata = {
  title: "Categories — Wardiere Admin",
};

export default async function CategoriesPage() {
  const categories = await getAllCategories();
  const counts = await Promise.all(
    categories.map((category) => getProductCountByCategory(category.id))
  );

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-medium">Categories</h1>
          <p className="text-muted-foreground">{categories.length} total</p>
        </div>
        <Button
          render={
            <Link href="/admin/categories/new">
              <Plus /> New category
            </Link>
          }
        />
      </div>

      <div className="overflow-hidden rounded-xl ring-1 ring-foreground/10">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-16">Image</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Slug</TableHead>
              <TableHead>Products</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {categories.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="py-10 text-center text-muted-foreground">
                  No categories found.
                </TableCell>
              </TableRow>
            )}
            {categories.map((category, i) => (
              <TableRow key={category.id}>
                <TableCell>
                  <div className="relative size-10 overflow-hidden rounded-md bg-muted">
                    {category.image ? (
                      <Image
                        src={getOptimizedImageUrl(category.image, { width: 80, height: 80 })}
                        alt=""
                        fill
                        className="object-cover"
                        sizes="40px"
                      />
                    ) : (
                      <div className="flex size-full items-center justify-center text-muted-foreground">
                        <ImageOff className="size-4" />
                      </div>
                    )}
                  </div>
                </TableCell>
                <TableCell className="font-medium">
                  <Link
                    href={`/admin/categories/${category.id}/edit`}
                    className="hover:underline"
                  >
                    {category.name}
                  </Link>
                </TableCell>
                <TableCell className="text-muted-foreground">{category.slug}</TableCell>
                <TableCell>{counts[i]}</TableCell>
                <TableCell>
                  <Badge variant={category.status === "active" ? "default" : "secondary"}>
                    {category.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      render={<Link href={`/admin/categories/${category.id}/edit`}>Edit</Link>}
                    />
                    <DeleteCategoryButton categoryId={category.id} categoryName={category.name} />
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
