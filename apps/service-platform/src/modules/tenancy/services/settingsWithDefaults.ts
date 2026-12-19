import type { ICreateTenantArgs } from "../interfaces/ICreateTenantArgs.ts";
import type { ITenantSettings } from "../../../interfaces/ITenantSettings.ts";
import { DEFAULT_TENANT_SETTINGS } from "../constants/DEFAULT_TENANT_SETTINGS.ts";
import { mergeSettings } from "./mergeSettings.ts";

/**
 * The settings of a new tenant: what the operator sent, defaults for the rest.
 *
 * @param settings - The settings of the creating request; absent when the operator sent none.
 * @returns The complete settings.
 */
export function settingsWithDefaults(settings: ICreateTenantArgs["settings"]): ITenantSettings {
  return mergeSettings(DEFAULT_TENANT_SETTINGS, settings);
}
