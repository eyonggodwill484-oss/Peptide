"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Plus, Trash2 } from "lucide-react";
import { createOrderAction } from "@/actions/order.actions";
import { createOrderSchema, type CreateOrderInput } from "@/schemas/order.schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import type { CustomerRow } from "@/lib/data/customers";
import type { ProductOption } from "@/lib/data/products";

type OrderFormProps = {
  customers: CustomerRow[];
  products: ProductOption[];
};

export function OrderForm({ customers, products }: OrderFormProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<CreateOrderInput>({
    resolver: zodResolver(createOrderSchema),
    defaultValues: {
      customerId: "",
      items: [{ productId: "", quantity: 1 }],
      shippingFee: 0,
      useCustomerAddress: true,
      notes: "",
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "items",
  });

  const items = form.watch("items");
  const shippingFee = form.watch("shippingFee") || 0;
  const productById = useMemo(() => new Map(products.map((p) => [p.id, p])), [products]);

  const subtotal = items.reduce((sum, item) => {
    const product = productById.get(item.productId);
    if (!product) return sum;
    const unitPrice = product.discount_price ?? product.price;
    return sum + unitPrice * (item.quantity || 0);
  }, 0);
  const total = subtotal + Number(shippingFee || 0);

  async function onSubmit(values: CreateOrderInput) {
    setIsSubmitting(true);
    const result = await createOrderAction(values);
    setIsSubmitting(false);

    if (!result.success) {
      toast.error(result.error);
      return;
    }

    toast.success("Order created.");
    router.push(`/admin/orders/${result.id}`);
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-6">
        <FormField
          control={form.control}
          name="customerId"
          render={({ field }) => (
            <FormItem className="max-w-sm">
              <FormLabel>Customer</FormLabel>
              <Select value={field.value} onValueChange={field.onChange}>
                <FormControl>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select a customer" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {customers.map((customer) => (
                    <SelectItem key={customer.id} value={customer.id}>
                      {customer.full_name} ({customer.email})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid gap-3">
          <FormLabel>Items</FormLabel>
          <div className="grid gap-2">
            {fields.map((fieldItem, index) => (
              <div key={fieldItem.id} className="flex items-start gap-2">
                <FormField
                  control={form.control}
                  name={`items.${index}.productId`}
                  render={({ field }) => (
                    <FormItem className="flex-1">
                      <Select value={field.value} onValueChange={field.onChange}>
                        <FormControl>
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Select a product" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {products.map((product) => (
                            <SelectItem key={product.id} value={product.id}>
                              {product.name} — €{(product.discount_price ?? product.price).toFixed(2)}{" "}
                              ({product.stock} in stock)
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name={`items.${index}.quantity`}
                  render={({ field }) => (
                    <FormItem className="w-24">
                      <FormControl>
                        <Input
                          type="number"
                          min="1"
                          step="1"
                          {...field}
                          value={Number.isNaN(field.value) ? "" : field.value}
                          onChange={(e) => field.onChange(e.target.valueAsNumber)}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  disabled={fields.length === 1}
                  onClick={() => remove(index)}
                  aria-label="Remove item"
                >
                  <Trash2 className="text-destructive" />
                </Button>
              </div>
            ))}
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="w-fit"
            onClick={() => append({ productId: "", quantity: 1 })}
          >
            <Plus /> Add item
          </Button>
        </div>

        <div className="grid max-w-sm gap-4">
          <FormField
            control={form.control}
            name="shippingFee"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Shipping fee</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    step="0.01"
                    min="0"
                    {...field}
                    value={Number.isNaN(field.value) ? "" : field.value}
                    onChange={(e) => field.onChange(e.target.valueAsNumber)}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="useCustomerAddress"
            render={({ field }) => (
              <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                <FormLabel className="!mt-0">Ship to customer&apos;s address on file</FormLabel>
                <FormControl>
                  <Switch checked={field.value} onCheckedChange={field.onChange} />
                </FormControl>
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="notes"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Notes</FormLabel>
                <FormControl>
                  <Textarea rows={3} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid max-w-sm gap-1 rounded-lg border bg-muted/30 p-4 text-sm">
          <div className="flex justify-between text-muted-foreground">
            <span>Subtotal</span>
            <span>€{subtotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-muted-foreground">
            <span>Shipping</span>
            <span>€{Number(shippingFee || 0).toFixed(2)}</span>
          </div>
          <div className="mt-1 flex justify-between border-t pt-1 font-medium text-foreground">
            <span>Total</span>
            <span>€{total.toFixed(2)}</span>
          </div>
        </div>

        <Button type="submit" loading={isSubmitting} className="w-fit">
          Create order
        </Button>
      </form>
    </Form>
  );
}
