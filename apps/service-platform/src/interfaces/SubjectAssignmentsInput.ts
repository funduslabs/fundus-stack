import type { TenantTransaction } from "../shared/database/interfaces/TenantTransaction.ts";
import type { AssignmentKind } from "./AssignmentKind.ts";
import type { AssignmentSubject } from "./AssignmentSubject.ts";

/**
 * The direct assignments of one kind of one subject.
 */
export interface SubjectAssignmentsInput {
  /** The open transaction of the request's tenant. */
  readonly transaction: TenantTransaction;
  /** The user, team or service account. */
  readonly subject: AssignmentSubject;
  /** Roles or permissions. */
  readonly kind: AssignmentKind;
}
