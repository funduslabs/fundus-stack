/**
 * A new user.
 */
export interface IInsertUserArgs {
  /** Id. */
  readonly id: string;
  /** Mail address, lower case. */
  readonly email: string;
  /** Name shown in the platform. */
  readonly displayName: string;
  /** Language; the tenant's default when absent. */
  readonly locale?: "en" | "de" | undefined;
  /** `active` (default) or `deactivated`. */
  readonly status?: "active" | "deactivated" | undefined;
  /** May sign in with an email code where SSO is enforced. */
  readonly isBreakGlass?: boolean | undefined;
  /** Id in an identity provider. */
  readonly externalId?: string | null | undefined;
}
