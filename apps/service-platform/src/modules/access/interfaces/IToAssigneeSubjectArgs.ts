import type { IAssignmentSubject } from "../../../interfaces/IAssignmentSubject.ts";

/**
 * Who an assignment reaches.
 */
export interface IToAssigneeSubjectArgs {
  /** The user, team or service account. */
  readonly subject: IAssignmentSubject;
  /** Teams only: also the members of every subteam. */
  readonly shouldIncludeSubteams: boolean;
}
