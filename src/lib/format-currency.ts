export const SITE_CURRENCY = "€";

export function formatPrice(amount: number): string {
  return `${SITE_CURRENCY}${amount.toFixed(2)}`;
}
