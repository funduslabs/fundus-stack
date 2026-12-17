import type { CustomerService } from "../../../interfaces/CustomerService.ts";

/**
 * The cursor value of a customer service for a sort field.
 */
export function customerServiceSortValueOf(customerService: CustomerService, field: string): string {
  if (field === "createdAt") return customerService.createdAt.toISOString();
  return field === "slug" ? customerService.slug : customerService.id;
}
