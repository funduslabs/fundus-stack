import type { IRelationship } from "@fundusstack/authz";
import type { TenantProductInput } from "../../../interfaces/TenantProductInput.ts";

/**
 * The relationship that makes the service account of a service of the
 * installation a member of a tenant while the tenant has the product
 * enabled: `tenant:<t>#member@service_account:<slug>`. The id of that
 * service account is the slug, so it is the `sub` of the JWT of the service.
 */
export function toServiceMemberRelationship(input: TenantProductInput): IRelationship {
  return {
    resource: { type: "tenant", id: input.tenantId },
    relation: "member",
    subject: { type: "service_account", id: input.product },
  };
}
