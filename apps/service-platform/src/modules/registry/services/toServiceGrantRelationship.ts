import type { IRelationship } from "@fundusstack/server-sdk/spicedb";
import type { ITenantProduct } from "../../../interfaces/ITenantProduct.ts";

/**
 * The relationship that gives the service account of a service of the
 * installation the permissions of services in a tenant:
 * `tenant:<t>#service@service_account:<slug>`. Every installed product has
 * it in every tenant, enabled or not, so a service can still delete its
 * relationships and hand over its events after it was disabled.
 *
 * @param input - The tenant and the slug of the product, which is its service account's id.
 * @returns The `tenant#service` relationship.
 */
export function toServiceGrantRelationship(input: ITenantProduct): IRelationship {
  return {
    resource: { type: "tenant", id: input.tenantId },
    relation: "service",
    subject: { type: "service_account", id: input.product },
  };
}
