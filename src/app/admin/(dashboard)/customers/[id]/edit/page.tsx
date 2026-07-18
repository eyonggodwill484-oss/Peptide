import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCustomerById } from "@/lib/data/customers";
import { CustomerForm } from "@/components/features/customers/customer-form";
import type { CustomerInput } from "@/schemas/customer.schema";

export const metadata: Metadata = {
  title: "Edit customer — Wardiere Admin",
};

export default async function EditCustomerPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const customer = await getCustomerById(id);

  if (!customer) notFound();

  const defaultValues: CustomerInput = {
    fullName: customer.full_name,
    email: customer.email,
    phone: customer.phone ?? "",
    addressLine1: customer.address_line1 ?? "",
    addressLine2: customer.address_line2 ?? "",
    city: customer.city ?? "",
    state: customer.state ?? "",
    postalCode: customer.postal_code ?? "",
    country: customer.country ?? "",
    notes: customer.notes ?? "",
  };

  return (
    <div className="grid max-w-2xl gap-6">
      <h1 className="font-heading text-2xl font-medium">Edit customer</h1>
      <CustomerForm defaultValues={defaultValues} customerId={customer.id} />
    </div>
  );
}
