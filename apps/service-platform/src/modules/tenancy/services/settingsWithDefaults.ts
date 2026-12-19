import type { ICreateTenantArgs } from "../interfaces/ICreateTenantArgs.ts";
import type { ITenantSettings } from "../../../interfaces/ITenantSettings.ts";

/**
 * The settings of a new tenant: what the operator sent, defaults for the rest.
 *
 * @param settings - The settings of the creating request; absent when the operator sent none.
 * @returns The complete settings.
 */
export function settingsWithDefaults(settings: ICreateTenantArgs["settings"]): ITenantSettings {
  return {
    serviceAccounts: { onOwnerDeactivated: settings?.serviceAccounts?.onOwnerDeactivated ?? "suspend" },
    security: { isMfaRequired: settings?.security?.isMfaRequired ?? false },
  };
}
