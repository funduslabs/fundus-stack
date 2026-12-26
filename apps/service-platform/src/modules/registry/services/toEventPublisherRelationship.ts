import type { IRelationship } from "@fundusstack/server-sdk/spicedb";
import type { IToEventPublisherRelationshipArgs } from "../interfaces/IToEventPublisherRelationshipArgs.ts";

/**
 * The relationship that lets a service account deliver events in a tenant,
 * `tenant:<t>#event_publisher@service_account:<id>`, the permission
 * `platform_publish_events`: for the service account of a customer service.
 * Services of the installation have the permission through `tenant#service`.
 *
 * @param input - The tenant and the id of the service account.
 * @returns The `tenant#event_publisher` relationship.
 */
export function toEventPublisherRelationship(input: IToEventPublisherRelationshipArgs): IRelationship {
  return {
    resource: { type: "tenant", id: input.tenantId },
    relation: "event_publisher",
    subject: { type: "service_account", id: input.serviceAccountId },
  };
}
