import type { JsonApiResource } from "../../../http/jsonApi/interfaces/JsonApiResource.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { Tenant } from "../interfaces/Tenant.ts";
import { tenantHostOf } from "./tenantHostOf.ts";

/**
 * Turns a tenant into its `tenants` resource, the operator's view of an
 * organization.
 */
export function toTenantResource(context: RequestContext, tenant: Tenant): JsonApiResource {
  return {
    type: "tenants",
    id: tenant.id,
    attributes: {
      name: tenant.name,
      slug: tenant.slug,
      host: tenantHostOf(context, tenant),
      status: tenant.status,
      defaultLocale: tenant.defaultLocale,
      settings: tenant.settings,
      createdAt: tenant.createdAt.toISOString(),
      updatedAt: tenant.updatedAt.toISOString(),
    },
    links: { self: `/api/platform/v1/tenants/${tenant.id}` },
  };
}
