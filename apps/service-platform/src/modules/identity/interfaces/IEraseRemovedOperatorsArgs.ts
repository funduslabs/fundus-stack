import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";

/**
 * Which operators stay when the identity data of the others is erased.
 */
export interface IEraseRemovedOperatorsArgs {
  /** The transaction of the operator partition. */
  readonly transaction: ITenantTransaction;
  /** The ids of the operators that are still configured. */
  readonly retainedIds: ReadonlySet<string>;
}
