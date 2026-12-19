import type { IAssignmentKind } from "../../../interfaces/IAssignmentKind.ts";
import type { IAssignmentSubject } from "../../../interfaces/IAssignmentSubject.ts";

/**
 * Names one assignment: what is given to whom.
 */
export interface IAssignmentKey {
  /** Roles or permissions. */
  readonly kind: IAssignmentKind;
  /** Id of the role or permission. */
  readonly targetId: string;
  /** The subject. */
  readonly subject: IAssignmentSubject;
}
