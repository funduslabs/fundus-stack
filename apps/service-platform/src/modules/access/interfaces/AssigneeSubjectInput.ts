import type { AssignmentSubject } from "../../../interfaces/AssignmentSubject.ts";

/**
 * Who an assignment reaches.
 */
export interface AssigneeSubjectInput {
  /** The user, team or service account. */
  readonly subject: AssignmentSubject;
  /** Teams only: also the members of every subteam. */
  readonly includeSubteams: boolean;
}
