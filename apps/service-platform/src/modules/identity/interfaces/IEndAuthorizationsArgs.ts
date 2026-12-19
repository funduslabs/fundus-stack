import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IEndAuthorizations } from "./IEndAuthorizations.ts";

/**
 * Authorizations to end inside an open transaction.
 */
export interface IEndAuthorizationsArgs extends IEndAuthorizations {
  /** The open transaction. */
  readonly transaction: ITenantTransaction;
}
