import type { Relationship } from "../../../shared/clients/spicedb/index.ts";
import { namespaceOf } from "../../../shared/products/index.ts";
import type { TenantProductInput } from "../interfaces/TenantProductInput.ts";

/**
 * The relationship that gives a tenant's principals a product's
 * permissions while its license gives access:
 * `tenant:<t>#licensed_<namespace>@product:<slug>`.
 */
export function toLicensedRelationship(input: TenantProductInput): Relationship {
  return {
    resource: { type: "tenant", id: input.tenantId },
    relation: `licensed_${namespaceOf(input.product)}`,
    subject: { type: "product", id: input.product },
  };
}
