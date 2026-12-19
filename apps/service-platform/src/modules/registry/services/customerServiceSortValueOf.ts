import type { ICustomerService } from "../../../interfaces/ICustomerService.ts";

/**
 * The cursor value of a customer service for a sort field.
 *
 * @param customerService - The customer service on the page.
 * @param field - The sort field: `createdAt`, `slug`, or any other for the id.
 * @returns The value the cursor holds for the field; a time as ISO 8601.
 */
export function customerServiceSortValueOf(customerService: ICustomerService, field: string): string {
  if (field === "createdAt") return customerService.createdAt.toISOString();
  return field === "slug" ? customerService.slug : customerService.id;
}
