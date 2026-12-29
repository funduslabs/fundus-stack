import type { ITenant } from "../../../interfaces/ITenant.ts";

/**
 * A new user.
 */
export interface IInsertUserArgs {
  /** The demo that gets the user, as `lockHandedOverDemo` locked it at the start of the transaction; `undefined` for every other tenant. */
  readonly demo: ITenant | undefined;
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
  /** Whether the user is asked once if they want a tour; only the owner of a demo is. */
  readonly isAskedForTour?: boolean | undefined;
}
