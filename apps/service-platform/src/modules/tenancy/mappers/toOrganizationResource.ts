import type { JsonApiResource } from "../../../http/jsonApi/interfaces/JsonApiResource.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { Tenant } from "../interfaces/Tenant.ts";
import { tenantHostOf } from "./tenantHostOf.ts";

/**
 * Turns a tenant into its `organizations` resource, the customer's view of
 * it (ADR G-0012 §2.8).
 */
export function toOrganizationResource(context: RequestContext, tenant: Tenant): JsonApiResource {
  return {
    type: "organizations",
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
    links: { self: "/api/platform/v1/organization" },
  };
}
