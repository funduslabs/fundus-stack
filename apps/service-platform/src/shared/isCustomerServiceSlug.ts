/**
 * Whether a slug is that of a customer service: it starts with `x-`
 * (`Customer services.md`, Rules (1)), which no product's slug does
 * (`productConfigSchema`).
 */
export function isCustomerServiceSlug(slug: string): boolean {
  return slug.startsWith("x-");
}
