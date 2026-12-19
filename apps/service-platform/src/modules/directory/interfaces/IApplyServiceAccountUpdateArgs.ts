import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IUpdateServiceAccountArgs } from "./IUpdateServiceAccountArgs.ts";

/**
 * A change of a service account inside its transaction.
 */
export interface IApplyServiceAccountUpdateArgs extends IUpdateServiceAccountArgs {
  /** The transaction. */
  readonly transaction: ITenantTransaction;
}
