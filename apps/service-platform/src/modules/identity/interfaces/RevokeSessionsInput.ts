import type { Actor } from "@fundusstack/core";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";

/**
 * The open sessions of a user to revoke, and why.
 */
export interface RevokeSessionsInput {
  /** The open transaction of the user's tenant. */
  readonly transaction: TenantTransaction;
  /** Id of the user. */
  readonly userId: string;
  /** `reason` of the `platform.session.revoked` events, e.g. `revoked` or `mfa_reset`. */
  readonly reason: string;
  /** `actor` of the `platform.session.revoked` events. */
  readonly actor: Actor;
  /** A session that stays, e.g. the caller's own. */
  readonly keepSessionId?: string;
}
