import { tenancyTenant } from "../tables/tenancyTenant.ts";

/**
 * The columns of `tenancy_tenant` that make a `Tenant`.
 *
 * @returns The columns by field.
 */
export function tenantColumns(): Pick<
  typeof tenancyTenant,
  | "id"
  | "slug"
  | "host"
  | "name"
  | "status"
  | "markedForDeletionAt"
  | "defaultLocale"
  | "settings"
  | "isDemo"
  | "expiresAt"
  | "phase"
  | "closedAt"
  | "exampleOwnerId"
  | "handedOverAt"
  | "peopleCount"
  | "createdAt"
  | "updatedAt"
> {
  return {
    id: tenancyTenant.id,
    slug: tenancyTenant.slug,
    host: tenancyTenant.host,
    name: tenancyTenant.name,
    status: tenancyTenant.status,
    markedForDeletionAt: tenancyTenant.markedForDeletionAt,
    defaultLocale: tenancyTenant.defaultLocale,
    settings: tenancyTenant.settings,
    isDemo: tenancyTenant.isDemo,
    expiresAt: tenancyTenant.expiresAt,
    phase: tenancyTenant.phase,
    closedAt: tenancyTenant.closedAt,
    exampleOwnerId: tenancyTenant.exampleOwnerId,
    handedOverAt: tenancyTenant.handedOverAt,
    peopleCount: tenancyTenant.peopleCount,
    createdAt: tenancyTenant.createdAt,
    updatedAt: tenancyTenant.updatedAt,
  };
}
