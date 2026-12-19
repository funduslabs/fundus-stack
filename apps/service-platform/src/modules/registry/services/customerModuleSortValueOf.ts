import type { ICustomerModule } from "../interfaces/ICustomerModule.ts";

/**
 * The cursor value of a customer module for a sort field.
 */
export function customerModuleSortValueOf(customerModule: ICustomerModule, field: string): string {
  if (field === "createdAt") return customerModule.createdAt.toISOString();
  return field === "slug" ? customerModule.slug : customerModule.id;
}
