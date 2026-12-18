import type { IJsonApiResource } from "@fundusstack/server";
import type { CustomerModule } from "../interfaces/CustomerModule.ts";

/**
 * Turns a customer module into its `customer-modules` resource.
 */
export function toCustomerModuleResource(customerModule: CustomerModule): IJsonApiResource {
  return {
    type: "customer-modules",
    id: customerModule.id,
    attributes: {
      slug: customerModule.slug,
      name: customerModule.name,
      description: customerModule.description,
      url: customerModule.url,
      status: customerModule.status,
      createdAt: customerModule.createdAt.toISOString(),
      updatedAt: customerModule.updatedAt.toISOString(),
    },
    links: { self: `/api/platform/v1/organization/customer-modules/${customerModule.id}` },
  };
}
