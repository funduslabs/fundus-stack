import type { AssignmentKind } from "../../../interfaces/AssignmentKind.ts";
import type { AssignmentSubject } from "../../../interfaces/AssignmentSubject.ts";

/**
 * Names one assignment: what is given to whom.
 */
export interface AssignmentKeyInput {
  /** Roles or permissions. */
  readonly kind: AssignmentKind;
  /** Id of the role or permission. */
  readonly targetId: string;
  /** The subject. */
  readonly subject: AssignmentSubject;
}
