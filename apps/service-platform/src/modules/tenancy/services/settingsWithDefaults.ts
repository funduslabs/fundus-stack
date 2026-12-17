import type { CreateTenantInput } from "../interfaces/CreateTenantInput.ts";
import type { TenantSettings } from "../../../interfaces/TenantSettings.ts";

/**
 * The settings of a new tenant: what the operator sent, defaults for the rest.
 */
export function settingsWithDefaults(settings: CreateTenantInput["settings"]): TenantSettings {
  return {
    serviceAccounts: { onOwnerDeactivated: settings?.serviceAccounts?.onOwnerDeactivated ?? "suspend" },
    security: { mfaRequired: settings?.security?.mfaRequired ?? false },
  };
}
