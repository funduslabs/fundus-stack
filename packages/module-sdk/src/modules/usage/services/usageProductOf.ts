import { CUSTOMER_MODULE } from "../constants/CUSTOMER_MODULE.ts";

/**
 * The product a module is reported as.
 *
 * @param slug The slug of the module.
 * @returns The slug, or `customer_module` for the module of a customer (`x-…`).
 */
export function usageProductOf(slug: string): string {
  return slug.startsWith("x-") ? CUSTOMER_MODULE : slug;
}
