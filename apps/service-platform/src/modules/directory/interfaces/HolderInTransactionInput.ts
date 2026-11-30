import type { TenantTransaction } from "../../../shared/database/index.ts";
import type { AssignmentHolder } from "./AssignmentHolder.ts";

/**
 * A user or team, inside the caller's tenant transaction.
 */
export interface HolderInTransactionInput {
  /** The open transaction of the request's tenant. */
  readonly transaction: TenantTransaction;
  /** The user or team. */
  readonly holder: AssignmentHolder;
}
