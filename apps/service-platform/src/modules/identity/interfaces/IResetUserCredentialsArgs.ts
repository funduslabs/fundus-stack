import type { IActor } from "@fundusstack/platform-sdk/core";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";

/**
 * A user whose authenticator apps and sessions an operator or a server command resets, inside
 * a transaction of its tenant.
 */
export interface IResetUserCredentialsArgs {
  /** The open transaction of the user's tenant. */
  readonly transaction: ITenantTransaction;
  /** Id of the user. */
  readonly userId: string;
  /** `reason` of the `platform.session.revoked` events. */
  readonly reason: string;
  /** `actor` of the `platform.session.revoked` events: the operator, or `system` for a server command. */
  readonly actor: IActor;
}
