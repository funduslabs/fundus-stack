import type { IOrganizationProduct } from "../interfaces/IOrganizationProduct.ts";
import type { IProductResource } from "../interfaces/IProductResource.ts";

/**
 * A product as the console shows it, from a resource of `GET /organization/products`.
 *
 * @param resource The resource.
 * @returns The product.
 */
export function productOf({ id, attributes }: IProductResource): IOrganizationProduct {
  return {
    slug: id,
    name: attributes.localizedName ?? { en: attributes.name ?? id },
    description: attributes.description ?? "",
    status: attributes.status ?? "available",
    isEnabled: attributes.isEnabled ?? false,
    ...(attributes.websiteUrl === undefined ? {} : { websiteUrl: attributes.websiteUrl }),
    ...(attributes.statusReason === undefined ? {} : { statusReason: attributes.statusReason }),
  };
}
