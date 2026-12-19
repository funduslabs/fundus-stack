import type { ITenantTransaction } from "./ITenantTransaction.ts";
import type { IAssignmentKind } from "./IAssignmentKind.ts";
import type { IAssignmentSubject } from "./IAssignmentSubject.ts";

/**
 * The direct assignments of one kind of one subject.
 */
export interface IListSubjectAssignmentsArgs {
  /** The open transaction of the request's tenant. */
  readonly transaction: ITenantTransaction;
  /** The user, team or service account. */
  readonly subject: IAssignmentSubject;
  /** Roles or permissions. */
  readonly kind: IAssignmentKind;
}
