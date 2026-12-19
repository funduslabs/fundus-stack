import type { ITenantTransaction } from "./ITenantTransaction.ts";
import type { IAssignmentSubject } from "./IAssignmentSubject.ts";

/**
 * One subject, inside the caller's tenant transaction.
 */
export interface IRemoveSubjectAssignmentsArgs {
  /** The open transaction of the request's tenant. */
  readonly transaction: ITenantTransaction;
  /** The user, team or service account. */
  readonly subject: IAssignmentSubject;
}
