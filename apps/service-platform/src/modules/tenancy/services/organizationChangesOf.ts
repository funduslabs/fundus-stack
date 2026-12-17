import { isDeepStrictEqual } from "node:util";
import type { Tenant } from "../../../interfaces/Tenant.ts";
import type { TenantChanges } from "../interfaces/TenantChanges.ts";
import type { UpdateOrganizationInput } from "../interfaces/UpdateOrganizationInput.ts";
import { mergeSettings } from "./mergeSettings.ts";

/**
 * What a `PATCH /organization` document changes in the tenant: only the
 * attributes whose value differs.
 */
export function organizationChangesOf(
  tenant: Tenant,
  attributes: UpdateOrganizationInput["document"]["data"]["attributes"],
): TenantChanges {
  const settings =
    attributes.settings === undefined ? undefined : mergeSettings(tenant.settings, attributes.settings);
  return {
    ...(attributes.name === undefined || attributes.name === tenant.name ? {} : { name: attributes.name }),
    ...(attributes.defaultLocale === undefined || attributes.defaultLocale === tenant.defaultLocale
      ? {}
      : { defaultLocale: attributes.defaultLocale }),
    ...(settings === undefined || isDeepStrictEqual(settings, tenant.settings) ? {} : { settings }),
  };
}
