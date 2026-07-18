import Link from "next/link";
import type { Metadata } from "next";
import { Package, Tags, ShoppingCart, Users, Star, DollarSign } from "lucide-react";
import { getProducts } from "@/lib/data/products";
import { getAllCategories } from "@/lib/data/categories";
import { getOrderStats, getRecentOrders } from "@/lib/data/orders";
import { getCustomers } from "@/lib/data/customers";
import { getPendingReviewCount } from "@/lib/data/reviews";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { AnimatedCard } from "@/components/features/layout/animated-card";
import { AnimatedCounter } from "@/components/features/layout/animated-counter";

export const metadata: Metadata = {
  title: "Dashboard — Wardiere Admin",
};

export default async function AdminDashboardPage() {
  const [
    { total: productCount },
    categories,
    orderStats,
    { total: customerCount },
    pendingReviewCount,
    recentOrders,
  ] = await Promise.all([
    getProducts({ page: 1, pageSize: 1 }),
    getAllCategories(),
    getOrderStats(),
    getCustomers({ page: 1, pageSize: 1 }),
    getPendingReviewCount(),
    getRecentOrders(5),
  ]);

  const stats = [
    { label: "Products", value: productCount, icon: Package, href: "/admin/products" },
    { label: "Categories", value: categories.length, icon: Tags, href: "/admin/categories" },
    { label: "Orders", value: orderStats.total, icon: ShoppingCart, href: "/admin/orders" },
    { label: "Customers", value: customerCount, icon: Users, href: "/admin/customers" },
    { label: "Pending reviews", value: pendingReviewCount, icon: Star, href: "/admin/reviews" },
  ];

  return (
    <div className="grid gap-6">
      <div>
        <h1 className="font-heading text-2xl font-medium">Dashboard</h1>
        <p className="text-muted-foreground">
          An overview of your store&apos;s products, orders, and customers.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <AnimatedCard index={0} className="xl:col-span-2">
          <Card className="h-full">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardDescription>Revenue (paid orders)</CardDescription>
                <CardTitle className="text-2xl">
                  <AnimatedCounter value={orderStats.revenue} prefix="$" />
                </CardTitle>
              </div>
              <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <DollarSign className="size-4.5" />
              </span>
            </CardHeader>
          </Card>
        </AnimatedCard>

        {stats.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <AnimatedCard key={stat.label} index={i + 1}>
              <Link href={stat.href}>
                <Card className="h-full">
                  <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                      <CardDescription>{stat.label}</CardDescription>
                      <CardTitle className="text-2xl">
                        <AnimatedCounter value={stat.value} />
                      </CardTitle>
                    </div>
                    <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <Icon className="size-4.5" />
                    </span>
                  </CardHeader>
                </Card>
              </Link>
            </AnimatedCard>
          );
        })}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent orders</CardTitle>
          <CardDescription>The latest orders placed in the store.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3">
          {recentOrders.length === 0 && (
            <p className="text-sm text-muted-foreground">No orders yet.</p>
          )}
          {recentOrders.map((order) => (
            <Link
              key={order.id}
              href={`/admin/orders/${order.id}`}
              className="flex items-center justify-between rounded-lg px-2 py-1.5 text-sm transition-colors hover:bg-accent/40"
            >
              <div>
                <p className="font-medium">{order.order_number}</p>
                <p className="text-muted-foreground">{order.customer?.full_name ?? "—"}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-medium">${Number(order.total).toFixed(2)}</span>
                <Badge variant={order.payment_status === "paid" ? "default" : "secondary"}>
                  {order.status}
                </Badge>
              </div>
            </Link>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
