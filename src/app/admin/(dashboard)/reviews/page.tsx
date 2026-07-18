import Link from "next/link";
import type { Metadata } from "next";
import { Plus, Star } from "lucide-react";
import { getReviews } from "@/lib/data/reviews";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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
import { ReviewRowActions } from "@/components/features/reviews/review-row-actions";
import type { ReviewRow } from "@/lib/data/reviews";

export const metadata: Metadata = {
  title: "Reviews — Wardiere Admin",
};

const PAGE_SIZE = 20;

type SearchParams = { page?: string; status?: string };

function buildQuery(params: SearchParams, overrides: SearchParams) {
  const merged = { ...params, ...overrides };
  const query = new URLSearchParams();
  if (merged.status) query.set("status", merged.status);
  if (merged.page) query.set("page", merged.page);
  const qs = query.toString();
  return qs ? `?${qs}` : "";
}

const STATUS_VARIANT: Record<ReviewRow["status"], "default" | "secondary" | "destructive"> = {
  pending: "secondary",
  approved: "default",
  rejected: "destructive",
};

export default async function ReviewsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const page = Math.max(1, Number(params.page) || 1);
  const validStatuses = ["pending", "approved", "rejected"];
  const status =
    params.status && validStatuses.includes(params.status)
      ? (params.status as ReviewRow["status"])
      : undefined;

  const { reviews, total } = await getReviews({ page, pageSize: PAGE_SIZE, status });
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-medium">Reviews</h1>
          <p className="text-muted-foreground">{total} total</p>
        </div>
        <Button
          render={
            <Link href="/admin/reviews/new">
              <Plus /> New review
            </Link>
          }
        />
      </div>

      <form className="flex flex-wrap gap-3" method="get">
        <Select name="status" defaultValue={params.status ?? "all"}>
          <SelectTrigger className="w-44">
            <SelectValue placeholder="All statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="approved">Approved</SelectItem>
            <SelectItem value="rejected">Rejected</SelectItem>
          </SelectContent>
        </Select>
        <Button type="submit" variant="outline">
          Filter
        </Button>
      </form>

      <div className="overflow-hidden rounded-xl ring-1 ring-foreground/10">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Product</TableHead>
              <TableHead>Author</TableHead>
              <TableHead>Rating</TableHead>
              <TableHead>Review</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {reviews.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="py-10 text-center text-muted-foreground">
                  No reviews found.
                </TableCell>
              </TableRow>
            )}
            {reviews.map((review) => (
              <TableRow key={review.id}>
                <TableCell className="font-medium">
                  {review.product?.name ?? "—"}
                </TableCell>
                <TableCell className="text-muted-foreground">
                  <Link href={`/admin/reviews/${review.id}/edit`} className="hover:underline">
                    {review.author_name}
                  </Link>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={
                          i < review.rating
                            ? "size-3.5 fill-primary text-primary"
                            : "size-3.5 text-muted-foreground/40"
                        }
                      />
                    ))}
                  </div>
                </TableCell>
                <TableCell className="max-w-xs truncate text-muted-foreground">
                  {review.title ? `${review.title} — ` : ""}
                  {review.body}
                </TableCell>
                <TableCell>
                  <Badge variant={STATUS_VARIANT[review.status]}>{review.status}</Badge>
                </TableCell>
                <TableCell className="text-right">
                  <ReviewRowActions review={review} />
                </TableCell>
              </TableRow>
            ))}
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
