import type { IJsonApiResource } from "@fundusstack/server";
import type { Tenant } from "../../../interfaces/Tenant.ts";

/**
 * Turns a tenant into its `organizations` resource, the customer's view of
 * it (ADR G-0012 §2.8).
 */
export function toOrganizationResource(tenant: Tenant): IJsonApiResource {
  return {
    type: "organizations",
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
    links: { self: "/api/platform/v1/organization" },
  };
}
