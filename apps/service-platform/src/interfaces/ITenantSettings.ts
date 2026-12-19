/**
 * The settings of a tenant (`settings` of the tenant and organization
 * resources), defaults applied.
 */
export interface ITenantSettings {
  /** Service accounts. */
  readonly serviceAccounts: {
    /** What happens to a service account when its owner is deactivated. */
    readonly onOwnerDeactivated: "suspend" | "keep";
  };
  /** Sign-in security. */
  readonly security: {
    /** Every user who signs in with an email code needs an authenticator app. */
    readonly isMfaRequired: boolean;
  };
}
