import type { IRelationship } from "@fundusstack/server-sdk/spicedb";
import { namespaceOf } from "@fundusstack/platform-sdk/manifest";
import type { ITenantProduct } from "../interfaces/ITenantProduct.ts";

/**
 * The relationship that gives a tenant's principals a product's
 * permissions while the product is enabled for the tenant:
 * `tenant:<t>#enabled_<namespace>@product:<slug>`.
 *
 * @param input - The tenant and the product's slug.
 * @returns The relationship.
 */
export function toEnabledRelationship(input: ITenantProduct): IRelationship {
  return {
    resource: { type: "tenant", id: input.tenantId },
    relation: `enabled_${namespaceOf(input.product)}`,
    subject: { type: "product", id: input.product },
  };
}
