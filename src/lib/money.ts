import { getPaystackCurrency } from "@/lib/paystack";

export function formatCoursePrice(price: { toString(): string }) {
  return new Intl.NumberFormat("en-GH", {
    style: "currency",
    currency: getPaystackCurrency(),
  }).format(Number(price.toString()));
}
