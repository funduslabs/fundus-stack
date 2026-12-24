import type { ITenantTransaction } from "./ITenantTransaction.ts";

/**
 * The owner of a demo whose relationship is queued again.
 */
export interface IRestoreOwnershipArgs {
  /** The open transaction of the demo. */
  readonly transaction: ITenantTransaction;
  /** The user who should be the owner. */
  readonly userId: string;
}
