import type { ITenantSettings } from "../../../interfaces/ITenantSettings.ts";
import type { IUpdateOrganizationArgs } from "../interfaces/IUpdateOrganizationArgs.ts";

/** The `settings` member of `PATCH /organization`. */
type ISettingsChange = IUpdateOrganizationArgs["document"]["data"]["attributes"]["settings"];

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
    security: { mfaRequired: change?.security?.mfaRequired ?? current.security.mfaRequired },
  };
}
