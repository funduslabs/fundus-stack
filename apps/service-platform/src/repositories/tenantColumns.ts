import { tenancyTenant } from "../tables/tenancyTenant.ts";

/**
 * The columns of `tenancy_tenant` that make a `Tenant`.
 */
export const tenantColumns = {
  id: tenancyTenant.id,
  slug: tenancyTenant.slug,
  host: tenancyTenant.host,
  name: tenancyTenant.name,
  status: tenancyTenant.status,
  markedForDeletionAt: tenancyTenant.markedForDeletionAt,
  defaultLocale: tenancyTenant.defaultLocale,
  settings: tenancyTenant.settings,
  createdAt: tenancyTenant.createdAt,
  updatedAt: tenancyTenant.updatedAt,
};
