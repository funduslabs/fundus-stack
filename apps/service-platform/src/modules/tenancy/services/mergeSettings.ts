import type { ITenantSettings } from "../../../interfaces/ITenantSettings.ts";
import type { ISettingsChange } from "../interfaces/ISettingsChange.ts";

/**
 * The settings after a change: every member the request sets replaces the
 * current one, the others stay.
 */
export function mergeSettings(current: ITenantSettings, change: ISettingsChange): ITenantSettings {
  return {
    serviceAccounts: {
      onOwnerDeactivated:
        change?.serviceAccounts?.onOwnerDeactivated ?? current.serviceAccounts.onOwnerDeactivated,
    },
    security: { isMfaRequired: change?.security?.isMfaRequired ?? current.security.isMfaRequired },
  };
}
