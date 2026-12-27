import type { IJsonApiResource } from "@fundusstack/server-sdk/http";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";
import type { ITenant } from "../../../interfaces/ITenant.ts";
import { baseDomainOf } from "./baseDomainOf.ts";
import { demoAttributesOf } from "./demoAttributesOf.ts";

/**
 * Turns a tenant into its `organizations` resource, the customer's view of
 * it.
 *
 * @param tenant - The stored tenant.
 * @returns The JSON:API resource of the organization.
 */
export function toOrganizationResource(tenant: ITenant): IJsonApiResource {
  const baseDomain = baseDomainOf(tenant.host);
  const supportUrl = usePlatformConfig().support.contactUrl;
  return {
    type: "organizations",
    id: tenant.id,
    attributes: {
      name: tenant.name,
      slug: tenant.slug,
      host: tenant.host,
      ...(baseDomain === undefined ? {} : { baseDomain }),
      status: tenant.status,
      defaultLocale: tenant.defaultLocale,
      settings: tenant.settings,
      ...(supportUrl === undefined ? {} : { supportUrl }),
      ...demoAttributesOf(tenant),
      createdAt: tenant.createdAt.toISOString(),
      updatedAt: tenant.updatedAt.toISOString(),
    },
    links: { self: "/api/platform/v1/organization" },
  };
}
