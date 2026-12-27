import type { IRelationship } from "@fundusstack/server-sdk/spicedb";
import type { ITenantProduct } from "../../../interfaces/ITenantProduct.ts";

/**
 * The relationship that makes the service account of a service of the
 * installation a member of a tenant while the tenant has the product
 * enabled: `tenant:<t>#member@service_account:<slug>`. The id of that
 * service account is the slug, so it is the `sub` of the JWT of the service.
 *
 * @param input - The tenant and the slug of the enabled product.
 * @returns The `tenant#member` relationship.
 */
export function toServiceMemberRelationship(input: ITenantProduct): IRelationship {
  return {
    resource: { type: "tenant", id: input.tenantId },
    relation: "member",
    subject: { type: "service_account", id: input.product },
  };
}
