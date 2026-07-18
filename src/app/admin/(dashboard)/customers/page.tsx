import Link from "next/link";
import type { Metadata } from "next";
import { Plus, Search, Mail, Phone } from "lucide-react";
import { getCustomers } from "@/lib/data/customers";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { DeleteCustomerButton } from "@/components/features/customers/delete-customer-button";

export const metadata: Metadata = {
  title: "Customers — Wardiere Admin",
};

const PAGE_SIZE = 20;

type SearchParams = { page?: string; search?: string };

function buildQuery(params: SearchParams, overrides: SearchParams) {
  const merged = { ...params, ...overrides };
  const query = new URLSearchParams();
  if (merged.search) query.set("search", merged.search);
  if (merged.page) query.set("page", merged.page);
  const qs = query.toString();
  return qs ? `?${qs}` : "";
}

export default async function CustomersPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const page = Math.max(1, Number(params.page) || 1);

  const { customers, total } = await getCustomers({
    page,
    pageSize: PAGE_SIZE,
    search: params.search,
  });

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-medium">Customers</h1>
          <p className="text-muted-foreground">{total} total</p>
        </div>
        <Button
          render={
            <Link href="/admin/customers/new">
              <Plus /> New customer
            </Link>
          }
        />
      </div>

      <form className="flex flex-wrap gap-3" method="get">
        <div className="relative max-w-xs flex-1">
          <Search className="pointer-events-none absolute inset-y-0 left-2.5 my-auto size-4 text-muted-foreground" />
          <Input
            name="search"
            placeholder="Search by name or email…"
            defaultValue={params.search}
            className="pl-9"
          />
        </div>
        <Button type="submit" variant="outline">
          Search
        </Button>
      </form>

      <div className="overflow-hidden rounded-xl ring-1 ring-foreground/10">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Contact</TableHead>
              <TableHead>Location</TableHead>
              <TableHead>Joined</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {customers.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="py-10 text-center text-muted-foreground">
                  No customers found.
                </TableCell>
              </TableRow>
            )}
            {customers.map((customer) => (
              <TableRow key={customer.id}>
                <TableCell className="font-medium">
                  <Link
                    href={`/admin/customers/${customer.id}/edit`}
                    className="hover:underline"
                  >
                    {customer.full_name}
                  </Link>
                </TableCell>
                <TableCell className="text-muted-foreground">
                  <div className="flex flex-col gap-0.5 text-xs">
                    <span className="flex items-center gap-1.5">
                      <Mail className="size-3.5" /> {customer.email}
                    </span>
                    {customer.phone && (
                      <span className="flex items-center gap-1.5">
                        <Phone className="size-3.5" /> {customer.phone}
                      </span>
                    )}
                  </div>
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {[customer.city, customer.country].filter(Boolean).join(", ") || "—"}
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {new Date(customer.created_at).toLocaleDateString()}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      render={<Link href={`/admin/customers/${customer.id}/edit`}>Edit</Link>}
                    />
                    <DeleteCustomerButton
                      customerId={customer.id}
                      customerName={customer.full_name}
                    />
                  </div>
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
