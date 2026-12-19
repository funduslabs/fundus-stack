import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";

/**
 * A user inside an open transaction of its tenant.
 */
export interface ISyncUserMfaEnabledArgs {
  /** The open transaction. */
  readonly transaction: ITenantTransaction;
  /** Id of the user. */
  readonly userId: string;
}
