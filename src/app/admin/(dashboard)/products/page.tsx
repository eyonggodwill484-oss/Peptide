import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { Plus, ImageOff, Search, Filter } from "lucide-react";
import { getProducts } from "@/lib/data/products";
import { getAllCategories } from "@/lib/data/categories";
import { getOptimizedImageUrl } from "@/lib/cloudinary-url";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { DeleteProductButton } from "@/components/features/products/delete-product-button";

export const metadata: Metadata = {
  title: "Products — Wardiere Admin",
};

const PAGE_SIZE = 20;

type SearchParams = {
  page?: string;
  search?: string;
  status?: string;
  category?: string;
};

function buildQuery(params: SearchParams, overrides: SearchParams) {
  const merged = { ...params, ...overrides };
  const query = new URLSearchParams();
  if (merged.search) query.set("search", merged.search);
  if (merged.status) query.set("status", merged.status);
  if (merged.category) query.set("category", merged.category);
  if (merged.page) query.set("page", merged.page);
  const qs = query.toString();
  return qs ? `?${qs}` : "";
}

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const page = Math.max(1, Number(params.page) || 1);
  const status =
    params.status === "draft" || params.status === "published"
      ? params.status
      : undefined;

  const [{ products, total }, categories] = await Promise.all([
    getProducts({
      page,
      pageSize: PAGE_SIZE,
      search: params.search,
      status,
      categoryId: params.category,
    }),
    getAllCategories(),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-medium">Products</h1>
          <p className="text-muted-foreground">{total} total</p>
        </div>
        <Button
          render={
            <Link href="/admin/products/new">
              <Plus /> New product
            </Link>
          }
        />
      </div>

      <form className="flex flex-wrap gap-3" method="get">
        <div className="relative max-w-xs flex-1">
          <Search className="pointer-events-none absolute inset-y-0 left-2.5 my-auto size-4 text-muted-foreground" />
          <Input
            name="search"
            placeholder="Search by name or SKU…"
            defaultValue={params.search}
            className="pl-9"
          />
        </div>
        <Select name="status" defaultValue={params.status ?? "all"}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="All statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value="draft">Draft</SelectItem>
            <SelectItem value="published">Published</SelectItem>
          </SelectContent>
        </Select>
        <Select name="category" defaultValue={params.category ?? "all"}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="All categories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All categories</SelectItem>
            {categories.map((category) => (
              <SelectItem key={category.id} value={category.id}>
                {category.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button type="submit" variant="outline">
          <Filter /> Filter
        </Button>
      </form>

      <div className="overflow-hidden rounded-xl ring-1 ring-foreground/10">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-16">Image</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Stock</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {products.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} className="py-10 text-center text-muted-foreground">
                  No products found.
                </TableCell>
              </TableRow>
            )}
            {products.map((product) => {
              const thumbnail = product.product_images[0]?.image_url;
              return (
                <TableRow key={product.id}>
                  <TableCell>
                    <div className="relative size-10 overflow-hidden rounded-md bg-muted">
                      {thumbnail ? (
                        <Image
                          src={getOptimizedImageUrl(thumbnail, { width: 80, height: 80 })}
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
                      href={`/admin/products/${product.id}/edit`}
                      className="hover:underline"
                    >
                      {product.name}
                    </Link>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {product.category?.name ?? "—"}
                  </TableCell>
                  <TableCell>
                    {product.discount_price ? (
                      <span className="flex items-center gap-1.5">
                        <span className="text-muted-foreground line-through">
                          €{product.price.toFixed(2)}
                        </span>
                        <span>€{product.discount_price.toFixed(2)}</span>
                      </span>
                    ) : (
                      `€${product.price.toFixed(2)}`
                    )}
                  </TableCell>
                  <TableCell>{product.stock}</TableCell>
                  <TableCell>
                    <Badge variant={product.status === "published" ? "default" : "secondary"}>
                      {product.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        render={<Link href={`/admin/products/${product.id}/edit`}>Edit</Link>}
                      />
                      <DeleteProductButton productId={product.id} productName={product.name} />
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      {totalPages > 1 && (
        <Pagination>
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                href={buildQuery(params, { page: String(Math.max(1, page - 1)) })}
                aria-disabled={page === 1}
              />
            </PaginationItem>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <PaginationItem key={p}>
                <PaginationLink
                  href={buildQuery(params, { page: String(p) })}
                  isActive={p === page}
                >
                  {p}
                </PaginationLink>
              </PaginationItem>
            ))}
            <PaginationItem>
              <PaginationNext
                href={buildQuery(params, { page: String(Math.min(totalPages, page + 1)) })}
                aria-disabled={page === totalPages}
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      )}
    </div>
  );
}
