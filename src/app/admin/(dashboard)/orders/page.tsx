import Link from "next/link";
import type { Metadata } from "next";
import { Plus, Search } from "lucide-react";
import { getOrders } from "@/lib/data/orders";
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
import type { OrderRow } from "@/lib/data/orders";

export const metadata: Metadata = {
  title: "Orders — Wardiere Admin",
};

const PAGE_SIZE = 20;

type SearchParams = { page?: string; search?: string; status?: string };

function buildQuery(params: SearchParams, overrides: SearchParams) {
  const merged = { ...params, ...overrides };
  const query = new URLSearchParams();
  if (merged.search) query.set("search", merged.search);
  if (merged.status) query.set("status", merged.status);
  if (merged.page) query.set("page", merged.page);
  const qs = query.toString();
  return qs ? `?${qs}` : "";
}

const STATUS_VARIANT: Record<OrderRow["status"], "default" | "secondary" | "destructive"> = {
  pending: "secondary",
  processing: "secondary",
  shipped: "default",
  delivered: "default",
  cancelled: "destructive",
  refunded: "destructive",
};

export default async function OrdersPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const page = Math.max(1, Number(params.page) || 1);
  const validStatuses = ["pending", "processing", "shipped", "delivered", "cancelled", "refunded"];
  const status =
    params.status && validStatuses.includes(params.status)
      ? (params.status as OrderRow["status"])
      : undefined;

  const { orders, total } = await getOrders({
    page,
    pageSize: PAGE_SIZE,
    search: params.search,
    status,
  });

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-medium">Orders</h1>
          <p className="text-muted-foreground">{total} total</p>
        </div>
        <Button
          render={
            <Link href="/admin/orders/new">
              <Plus /> New order
            </Link>
          }
        />
      </div>

      <form className="flex flex-wrap gap-3" method="get">
        <div className="relative max-w-xs flex-1">
          <Search className="pointer-events-none absolute inset-y-0 left-2.5 my-auto size-4 text-muted-foreground" />
          <Input
            name="search"
            placeholder="Search by order number…"
            defaultValue={params.search}
            className="pl-9"
          />
        </div>
        <Select name="status" defaultValue={params.status ?? "all"}>
          <SelectTrigger className="w-44">
            <SelectValue placeholder="All statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="processing">Processing</SelectItem>
            <SelectItem value="shipped">Shipped</SelectItem>
            <SelectItem value="delivered">Delivered</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
            <SelectItem value="refunded">Refunded</SelectItem>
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
              <TableHead>Order</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Items</TableHead>
              <TableHead>Total</TableHead>
              <TableHead>Payment</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Date</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {orders.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} className="py-10 text-center text-muted-foreground">
                  No orders found.
                </TableCell>
              </TableRow>
            )}
            {orders.map((order) => (
              <TableRow key={order.id}>
                <TableCell className="font-medium">
                  <Link href={`/admin/orders/${order.id}`} className="hover:underline">
                    {order.order_number}
                  </Link>
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {order.customer?.full_name ?? "—"}
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {order.order_items.reduce((sum, item) => sum + item.quantity, 0)}
                </TableCell>
                <TableCell>${Number(order.total).toFixed(2)}</TableCell>
                <TableCell>
                  <Badge variant={order.payment_status === "paid" ? "default" : "secondary"}>
                    {order.payment_status}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Badge variant={STATUS_VARIANT[order.status]}>{order.status}</Badge>
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {new Date(order.created_at).toLocaleDateString()}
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
