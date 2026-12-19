import type { ICustomerService } from "../../../interfaces/ICustomerService.ts";

/**
 * The cursor value of a customer service for a sort field.
 */
export function customerServiceSortValueOf(customerService: ICustomerService, field: string): string {
  if (field === "createdAt") return customerService.createdAt.toISOString();
  return field === "slug" ? customerService.slug : customerService.id;
}
