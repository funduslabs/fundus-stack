import type { TenantSettings } from "../../../interfaces/TenantSettings.ts";
import type { UpdateOrganizationInput } from "../interfaces/UpdateOrganizationInput.ts";

/** The `settings` member of `PATCH /organization`. */
type SettingsChange = UpdateOrganizationInput["document"]["data"]["attributes"]["settings"];

/**
 * The settings after a change: every member the request sets replaces the
 * current one, the others stay.
 */
export function mergeSettings(current: TenantSettings, change: SettingsChange): TenantSettings {
  return {
    serviceAccounts: {
      onOwnerDeactivated:
        change?.serviceAccounts?.onOwnerDeactivated ?? current.serviceAccounts.onOwnerDeactivated,
    },
    security: { mfaRequired: change?.security?.mfaRequired ?? current.security.mfaRequired },
  };
}
