import type { Metadata } from "next";
import { CustomerForm } from "@/components/features/customers/customer-form";

export const metadata: Metadata = {
  title: "New customer — Wardiere Admin",
};

export default function NewCustomerPage() {
  return (
    <div className="grid max-w-2xl gap-6">
      <h1 className="font-heading text-2xl font-medium">New customer</h1>
      <CustomerForm />
    </div>
  );
}
