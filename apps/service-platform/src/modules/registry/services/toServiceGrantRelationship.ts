import type { IRelationship } from "@fundusstack/authz";
import type { TenantProductInput } from "../../../interfaces/TenantProductInput.ts";

/**
 * The relationship that gives the service account of a service of the
 * installation the permissions of services in a tenant:
 * `tenant:<t>#service@service_account:<slug>`. Every installed product has
 * it in every tenant, enabled or not, so a service can still delete its
 * relationships and hand over its events after it was disabled.
 */
export function toServiceGrantRelationship(input: TenantProductInput): IRelationship {
  return {
    resource: { type: "tenant", id: input.tenantId },
    relation: "service",
    subject: { type: "service_account", id: input.product },
  };
}
