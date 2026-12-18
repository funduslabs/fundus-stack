import type { IRelationship } from "@fundusstack/authz";
import { namespaceOf } from "@fundusstack/manifest";
import type { TenantProductInput } from "../interfaces/TenantProductInput.ts";

/**
 * The relationship that gives a tenant's principals a product's
 * permissions while the product is enabled for the tenant:
 * `tenant:<t>#enabled_<namespace>@product:<slug>`.
 */
export function toEnabledRelationship(input: TenantProductInput): IRelationship {
  return {
    resource: { type: "tenant", id: input.tenantId },
    relation: `enabled_${namespaceOf(input.product)}`,
    subject: { type: "product", id: input.product },
  };
}
