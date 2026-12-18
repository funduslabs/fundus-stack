import type { IAssignee } from "@fundusstack/platform-sdk";

/** Props of `AssigneeReach`. */
export interface IAssigneeReachProps {
  /** The assignee; only a team's assignment has a reach. */
  readonly assignee: IAssignee;
}
