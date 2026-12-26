import type { IJsonApiResource } from "@fundusstack/server-sdk/http";
import { useProductRegistry } from "../../../clients/useProductRegistry.ts";
import { productDataAttributesOf } from "../../../services/productDataAttributesOf.ts";
import type { IPendingProductDeletion } from "../interfaces/IPendingProductDeletion.ts";

/**
 * Turns a pending deletion of a product's data into its
 * `tenant-product-deletions` resource: the tenant, the product and how far
 * the deletion is. Its `self` link is the product of the tenant.
 *
 * @param pending - The pending deletion with its tenant.
 * @returns The resource.
 */
export function toTenantProductDeletionResource({
  deletion,
  tenant,
}: IPendingProductDeletion): IJsonApiResource {
  const product = useProductRegistry().products.find((candidate) => candidate.slug === deletion.product);
  return {
    type: "tenant-product-deletions",
    id: deletion.id,
    attributes: {
      tenantId: tenant.id,
      tenantName: tenant.name,
      tenantSlug: tenant.slug,
      product: deletion.product,
      productName: product?.manifest?.name.en ?? deletion.product,
      ...productDataAttributesOf(deletion),
    },
    links: { self: `/api/platform/v1/tenants/${tenant.id}/products/${deletion.product}` },
  };
}
