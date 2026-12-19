import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IUpdateUserArgs } from "./IUpdateUserArgs.ts";

/**
 * A user change and the open transaction of its tenant.
 */
export interface IApplyUserUpdateArgs extends IUpdateUserArgs {
  /** The transaction. */
  readonly transaction: ITenantTransaction;
}
