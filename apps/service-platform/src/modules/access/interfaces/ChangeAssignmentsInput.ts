import type { TenantTransaction } from "../../../shared/database/index.ts";
import type { AssignmentKind } from "../../../interfaces/AssignmentKind.ts";
import type { AssignmentSubject } from "../../../interfaces/AssignmentSubject.ts";
import type { LinkageEntry } from "../../../interfaces/LinkageEntry.ts";

/**
 * Roles or permissions to give to or take from one subject, inside the
 * caller's tenant transaction. The caller has loaded the subject.
 */
export interface ChangeAssignmentsInput {
  /** The open transaction of the request's tenant. */
  readonly transaction: TenantTransaction;
  /** The user, team or service account. */
  readonly subject: AssignmentSubject;
  /** Roles or permissions. */
  readonly kind: AssignmentKind;
  /** The entries of the linkage document. */
  readonly entries: readonly LinkageEntry[];
  /** JSON pointer of the entries' array in the request document, e.g. `/data`. */
  readonly pointer: string;
}
