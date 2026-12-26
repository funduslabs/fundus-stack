import type { IJsonApiResource } from "@fundusstack/server-sdk/http";
import type { ICustomerModule } from "../interfaces/ICustomerModule.ts";

/**
 * Turns a customer module into its `customer-modules` resource.
 *
 * @param customerModule - The customer module as stored.
 * @returns The `customer-modules` resource.
 */
export function toCustomerModuleResource(customerModule: ICustomerModule): IJsonApiResource {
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
