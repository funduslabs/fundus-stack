import type { ITenantTransaction } from "./ITenantTransaction.ts";
import type { IAssignmentKind } from "./IAssignmentKind.ts";
import type { IAssignmentSubject } from "./IAssignmentSubject.ts";
import type { ILinkageEntry } from "./ILinkageEntry.ts";

/**
 * Roles or permissions to give to or take from one subject, inside the
 * caller's tenant transaction. The caller has loaded the subject.
 */
export interface IChangeAssignments {
  /** The open transaction of the request's tenant. */
  readonly transaction: ITenantTransaction;
  /** The user, team or service account. */
  readonly subject: IAssignmentSubject;
  /** Roles or permissions. */
  readonly kind: IAssignmentKind;
  /** The entries of the linkage document. */
  readonly entries: readonly ILinkageEntry[];
  /** JSON pointer of the entries' array in the request document, e.g. `/data`. */
  readonly pointer: string;
}
