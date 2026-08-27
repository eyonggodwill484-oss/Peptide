import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft, Mail, Phone } from "lucide-react";
import { getOrderById } from "@/lib/data/orders";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { OrderStatusForm } from "@/components/features/orders/order-status-form";
import { DeleteOrderButton } from "@/components/features/orders/delete-order-button";

export const metadata: Metadata = {
  title: "Order details — Wardiere Admin",
};

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const order = await getOrderById(id);

  if (!order) notFound();

  const address = order.shipping_address;

  return (
    <div className="grid max-w-4xl gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="grid gap-1">
          <Link
            href="/admin/orders"
            className="flex items-center gap-1 text-sm text-muted-foreground hover:text-primary"
          >
            <ArrowLeft className="size-3.5" /> All orders
          </Link>
          <h1 className="font-heading text-2xl font-medium">{order.order_number}</h1>
        </div>
        <DeleteOrderButton
          orderId={order.id}
          orderNumber={order.order_number}
          redirectAfter
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="grid gap-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Items</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-3">
              {order.order_items.map((item) => (
                <div key={item.id} className="flex items-center justify-between text-sm">
                  <div>
                    <p className="font-medium">{item.product_name}</p>
                    <p className="text-muted-foreground">
                      {item.quantity} × €{Number(item.unit_price).toFixed(2)}
                    </p>
                  </div>
                  <span className="font-medium">€{Number(item.line_total).toFixed(2)}</span>
                </div>
              ))}
              <div className="mt-2 grid gap-1 border-t pt-3 text-sm">
                <div className="flex justify-between text-muted-foreground">
                  <span>Subtotal</span>
                  <span>€{Number(order.subtotal).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>Shipping</span>
                  <span>€{Number(order.shipping_fee).toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-medium text-foreground">
                  <span>Total</span>
                  <span>€{Number(order.total).toFixed(2)}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Update order</CardTitle>
            </CardHeader>
            <CardContent>
              <OrderStatusForm order={order} />
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Customer</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-2 text-sm">
              <Link
                href={`/admin/customers/${order.customer?.id}/edit`}
                className="font-medium hover:underline"
              >
                {order.customer?.full_name ?? "Unknown customer"}
              </Link>
              {order.customer?.email && (
                <span className="flex items-center gap-1.5 text-muted-foreground">
                  <Mail className="size-3.5" /> {order.customer.email}
                </span>
              )}
            </CardContent>
          </Card>

          {address && (
            <Card>
              <CardHeader>
                <CardTitle>Shipping address</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-0.5 text-sm text-muted-foreground">
                <span className="font-medium text-foreground">{address.name}</span>
                <span>{address.addressLine1}</span>
                {address.addressLine2 && <span>{address.addressLine2}</span>}
                <span>
                  {[address.city, address.state, address.postalCode].filter(Boolean).join(", ")}
                </span>
                <span>{address.country}</span>
                {address.phone && (
                  <span className="mt-1 flex items-center gap-1.5">
                    <Phone className="size-3.5" /> {address.phone}
                  </span>
                )}
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle>Summary</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-2 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Placed</span>
                <span>{new Date(order.created_at).toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Payment</span>
                <Badge variant={order.payment_status === "paid" ? "default" : "secondary"}>
                  {order.payment_status}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Status</span>
                <Badge>{order.status}</Badge>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
