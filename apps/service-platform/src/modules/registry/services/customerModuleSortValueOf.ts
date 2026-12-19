import type { ICustomerModule } from "../interfaces/ICustomerModule.ts";

/**
 * The cursor value of a customer module for a sort field.
 *
 * @param customerModule - The customer module on the page.
 * @param field - The sort field: `createdAt`, `slug`, or any other for the id.
 * @returns The value the cursor holds for the field; a time as ISO 8601.
 */
export function customerModuleSortValueOf(customerModule: ICustomerModule, field: string): string {
  if (field === "createdAt") return customerModule.createdAt.toISOString();
  return field === "slug" ? customerModule.slug : customerModule.id;
}
