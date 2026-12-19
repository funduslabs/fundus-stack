import type { IRelationshipUpdate } from "@fundusstack/authz";
import type { IToCustomerTenantLinksArgs } from "../interfaces/IToCustomerTenantLinksArgs.ts";

/**
 * The `tenant` links of the `customer_resource` objects that a batch adds
 * relationships to, as resource or subject, once each: the platform writes
 * them itself, since the id of the object already names the tenant.
 */
export function toCustomerTenantLinks(input: IToCustomerTenantLinksArgs): IRelationshipUpdate[] {
  const ids = new Set(
    input.updates
      .filter((update) => update.operation !== "delete")
      .flatMap(({ relationship }) => [relationship.resource, relationship.subject])
      .filter((object) => object.type === "customer_resource")
      .map((object) => object.id),
  );
  return [...ids].map((id) => ({
    operation: "touch",
    relationship: {
      resource: { type: "customer_resource", id },
      relation: "tenant",
      subject: { type: "tenant", id: input.tenantId },
    },
  }));
}
