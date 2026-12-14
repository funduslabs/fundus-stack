import type { TenantTransaction } from "../../../shared/database/index.ts";

/**
 * A user whose authenticator apps and sessions an operator resets, inside
 * a transaction of its tenant.
 */
export interface ResetCredentialsInput {
  /** The open transaction of the user's tenant. */
  readonly transaction: TenantTransaction;
  /** Id of the user, `usr_…`. */
  readonly userId: string;
  /** `reason` of the `platform.session.revoked` events. */
  readonly reason: string;
}
