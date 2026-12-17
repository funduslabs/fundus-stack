import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { AssignmentHolder } from "./AssignmentHolder.ts";

/**
 * A user, team or service account, inside the caller's tenant transaction.
 */
export interface HolderInTransactionInput {
  /** The open transaction of the request's tenant. */
  readonly transaction: TenantTransaction;
  /** The user, team or service account. */
  readonly holder: AssignmentHolder;
}
