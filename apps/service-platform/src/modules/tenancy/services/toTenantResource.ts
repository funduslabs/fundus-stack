import type { IJsonApiResource } from "@fundusstack/server-sdk/http";
import type { ITenant } from "../../../interfaces/ITenant.ts";
import { demoAttributesOf } from "./demoAttributesOf.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";

/**
 * Turns a tenant into its `tenants` resource, the operator's view of an
 * organization.
 *
 * @param tenant - The stored tenant, with its unconfirmed services while it is `being_deleted`.
 * @returns The JSON:API resource of the tenant.
 */
export function toTenantResource(tenant: ITenant): IJsonApiResource {
  return {
    type: "tenants",
    id: tenant.id,
    attributes: {
      name: tenant.name,
      slug: tenant.slug,
      host: tenant.host,
      status: tenant.status,
      ...(tenant.markedForDeletionAt === null
        ? {}
        : {
            markedForDeletionAt: tenant.markedForDeletionAt.toISOString(),
            finalDeletionAllowedAt: new Date(
              tenant.markedForDeletionAt.getTime() + usePlatformConfig().durations.deletionPeriod,
            ).toISOString(),
          }),
      ...(tenant.unconfirmedServices === undefined
        ? {}
        : { unconfirmedServices: tenant.unconfirmedServices }),
      defaultLocale: tenant.defaultLocale,
      settings: tenant.settings,
      ...demoAttributesOf(tenant),
      createdAt: tenant.createdAt.toISOString(),
      updatedAt: tenant.updatedAt.toISOString(),
    },
    links: { self: `/api/platform/v1/tenants/${tenant.id}` },
  };
}
