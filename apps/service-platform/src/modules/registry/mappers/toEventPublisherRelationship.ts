import type { Relationship } from "@fundusstack/authz";
import type { TenantServiceAccountInput } from "../interfaces/TenantServiceAccountInput.ts";

/**
 * The relationship that lets a service account deliver events in a tenant,
 * `tenant:<t>#event_publisher@service_account:<id>`, the permission
 * `platform_publish_events`: for a service of the installation (its id is the
 * slug) and for the service account of a customer service.
 */
export function toEventPublisherRelationship(input: TenantServiceAccountInput): Relationship {
  return {
    resource: { type: "tenant", id: input.tenantId },
    relation: "event_publisher",
    subject: { type: "service_account", id: input.serviceAccountId },
  };
}
