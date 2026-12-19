import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IAssignmentHolder } from "./IAssignmentHolder.ts";

/**
 * A user, team or service account, inside the caller's tenant transaction.
 */
export interface IHolderInTransaction {
  /** The open transaction of the request's tenant. */
  readonly transaction: ITenantTransaction;
  /** The user, team or service account. */
  readonly holder: IAssignmentHolder;
}
