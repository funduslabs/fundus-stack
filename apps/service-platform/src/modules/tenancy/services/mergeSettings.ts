import type { ITenantSettings } from "../../../interfaces/ITenantSettings.ts";
import type { ISettingsChange } from "../interfaces/ISettingsChange.ts";

/**
 * The settings after a change: every member the request sets replaces the
 * current one, the others stay.
 *
 * @param current - The tenant's settings before the change.
 * @param change - The members the request sets; absent ones keep their value.
 * @returns The complete settings after the change.
 */
export function mergeSettings(current: ITenantSettings, change: ISettingsChange): ITenantSettings {
  return {
    serviceAccounts: {
      onOwnerDeactivated:
        change?.serviceAccounts?.onOwnerDeactivated ?? current.serviceAccounts.onOwnerDeactivated,
    },
    security: securityOf(current.security, change?.security),
  };
}

/** The security settings after a change of some of their members. */
function securityOf(
  current: ITenantSettings["security"],
  change: NonNullable<ISettingsChange>["security"],
): ITenantSettings["security"] {
  return {
    isMfaRequired: change?.isMfaRequired ?? current.isMfaRequired,
    isSsoEnforced: change?.isSsoEnforced ?? current.isSsoEnforced,
    isJustInTimeProvisioningEnabled:
      change?.isJustInTimeProvisioningEnabled ?? current.isJustInTimeProvisioningEnabled,
  };
}
