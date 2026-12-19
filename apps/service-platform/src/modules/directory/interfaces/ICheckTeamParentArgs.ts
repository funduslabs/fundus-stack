import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";

/**
 * A parent a team is to get, to check inside the transaction.
 */
export interface ICheckTeamParentArgs {
  /** The transaction. */
  readonly transaction: ITenantTransaction;
  /** The team that moves; absent for a new team. */
  readonly teamId?: string;
  /** The new parent; null for a top-level team. */
  readonly parentId: string | null;
}
