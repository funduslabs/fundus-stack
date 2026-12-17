import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";

/**
 * Which operators stay when the identity data of the others is erased.
 */
export interface EraseRemovedOperatorsInput {
  /** The transaction of the operator partition. */
  readonly transaction: TenantTransaction;
  /** The ids of the operators that are still configured. */
  readonly retainedIds: ReadonlySet<string>;
}
