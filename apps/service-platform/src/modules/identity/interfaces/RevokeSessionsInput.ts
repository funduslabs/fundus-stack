import type { TenantTransaction } from "../../../shared/database/index.ts";

/**
 * The open sessions of a user to revoke, and why.
 */
export interface RevokeSessionsInput {
  /** The open transaction of the user's tenant. */
  readonly transaction: TenantTransaction;
  /** Id of the user, `usr_…`. */
  readonly userId: string;
  /** `reason` of the `platform.session.revoked` events, e.g. `revoked` or `mfa_reset`. */
  readonly reason: string;
  /** A session that stays, e.g. the caller's own. */
  readonly keepSessionId?: string;
}
