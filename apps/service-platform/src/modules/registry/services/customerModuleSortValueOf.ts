import type { CustomerModule } from "../interfaces/CustomerModule.ts";

/**
 * The cursor value of a customer module for a sort field.
 */
export function customerModuleSortValueOf(customerModule: CustomerModule, field: string): string {
  if (field === "createdAt") return customerModule.createdAt.toISOString();
  return field === "slug" ? customerModule.slug : customerModule.id;
}
