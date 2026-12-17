import type { TenantTransaction } from "../../../shared/database/index.ts";
import type { AssignmentSubject } from "../../../interfaces/AssignmentSubject.ts";

/**
 * One subject, inside the caller's tenant transaction.
 */
export interface SubjectInTransactionInput {
  /** The open transaction of the request's tenant. */
  readonly transaction: TenantTransaction;
  /** The user, team or service account. */
  readonly subject: AssignmentSubject;
}
