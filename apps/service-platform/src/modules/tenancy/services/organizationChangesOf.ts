import { isDeepStrictEqual } from "node:util";
import type { ITenant } from "../../../interfaces/ITenant.ts";
import type { ITenantChanges } from "../interfaces/ITenantChanges.ts";
import type { IUpdateOrganizationArgs } from "../interfaces/IUpdateOrganizationArgs.ts";
import { mergeSettings } from "./mergeSettings.ts";

/**
 * What a `PATCH /organization` document changes in the tenant: only the
 * attributes whose value differs.
 */
export function organizationChangesOf(
  tenant: ITenant,
  attributes: IUpdateOrganizationArgs["document"]["data"]["attributes"],
): ITenantChanges {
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
