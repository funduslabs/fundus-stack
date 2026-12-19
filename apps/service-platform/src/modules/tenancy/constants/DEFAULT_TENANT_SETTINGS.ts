import type { ITenantSettings } from "../../../interfaces/ITenantSettings.ts";

/**
 * The settings of a new tenant where the operator sends none: service
 * accounts of a deactivated owner are suspended, and MFA, enforced single
 * sign-on and just-in-time provisioning are off.
 */
export const DEFAULT_TENANT_SETTINGS = {
  serviceAccounts: { onOwnerDeactivated: "suspend" },
  security: { isMfaRequired: false, isSsoEnforced: false, isJustInTimeProvisioningEnabled: false },
} as const satisfies ITenantSettings;
