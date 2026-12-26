import type { IJsonApiResource } from "@fundusstack/server-sdk/http";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";
import type { ITenant } from "../../../interfaces/ITenant.ts";
import { HAND_OVER_DELAY_SECONDS } from "../../../constants/HAND_OVER_DELAY_SECONDS.ts";

/**
 * A demo as the `demo-tenants` resource, the view of the service that
 * manages the demos: nothing about the people in it but the invented owner
 * until the hand-over.
 *
 * @param tenant - The stored demo, with its unconfirmed services while it is `being_deleted`.
 * @returns The JSON:API resource of the demo.
 */
export function toDemoTenantResource(tenant: ITenant): IJsonApiResource {
  const { closedAt, expiresAt, exampleOwnerId, markedForDeletionAt, unconfirmedServices } = tenant;
  return {
    type: "demo-tenants",
    id: tenant.id,
    attributes: {
      name: tenant.name,
      slug: tenant.slug,
      host: tenant.host,
      status: tenant.status,
      phase: tenant.phase,
      ...(expiresAt === null ? {} : { expiresAt: expiresAt.toISOString() }),
      ...(tenant.phase !== "closing" || closedAt === null
        ? {}
        : { handOverAllowedAt: later(closedAt, HAND_OVER_DELAY_SECONDS * 1000) }),
      ...(markedForDeletionAt === null
        ? {}
        : {
            markedForDeletionAt: markedForDeletionAt.toISOString(),
            finalDeletionAllowedAt: later(markedForDeletionAt, usePlatformConfig().durations.deletionPeriod),
          }),
      ...(unconfirmedServices === undefined ? {} : { unconfirmedServices }),
      createdAt: tenant.createdAt.toISOString(),
      updatedAt: tenant.updatedAt.toISOString(),
    },
    ...(exampleOwnerId === null
      ? {}
      : { relationships: { exampleOwner: { data: { type: "users", id: exampleOwnerId } } } }),
    links: { self: `/api/platform/v1/demo-tenants/${tenant.id}` },
  };
}

/** The moment some milliseconds after another, as a timestamp of the API. */
function later(moment: Date, milliseconds: number): string {
  return new Date(moment.getTime() + milliseconds).toISOString();
}
