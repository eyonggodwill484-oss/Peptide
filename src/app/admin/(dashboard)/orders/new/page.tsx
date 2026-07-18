import type { Metadata } from "next";
import { getAllCustomers } from "@/lib/data/customers";
import { getAllProductsForSelect } from "@/lib/data/products";
import { OrderForm } from "@/components/features/orders/order-form";

export const metadata: Metadata = {
  title: "New order — Wardiere Admin",
};

export default async function NewOrderPage() {
  const [customers, products] = await Promise.all([
    getAllCustomers(),
    getAllProductsForSelect(),
  ]);

  return (
    <div className="grid max-w-2xl gap-6">
      <h1 className="font-heading text-2xl font-medium">New order</h1>
      <OrderForm customers={customers} products={products} />
    </div>
  );
}
