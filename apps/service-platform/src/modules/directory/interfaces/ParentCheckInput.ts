import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";

/**
 * A parent a team is to get, to check inside the transaction.
 */
export interface ParentCheckInput {
  /** The transaction. */
  readonly transaction: TenantTransaction;
  /** The team that moves; absent for a new team. */
  readonly teamId?: string;
  /** The new parent; null for a top-level team. */
  readonly parentId: string | null;
}
