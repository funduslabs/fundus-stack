import type { JsonApiResource } from "@fundusstack/server";
import type { Tenant } from "../interfaces/Tenant.ts";

/**
 * Turns a tenant into its `tenants` resource, the operator's view of an
 * organization.
 */
export function toTenantResource(tenant: Tenant): JsonApiResource {
  return {
    type: "tenants",
    id: tenant.id,
    attributes: {
      name: tenant.name,
      slug: tenant.slug,
      host: tenant.host,
      status: tenant.status,
      defaultLocale: tenant.defaultLocale,
      settings: tenant.settings,
      createdAt: tenant.createdAt.toISOString(),
      updatedAt: tenant.updatedAt.toISOString(),
    },
    links: { self: `/api/platform/v1/tenants/${tenant.id}` },
  };
}
