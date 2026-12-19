/**
 * A directory subject roles and permissions are given to: a user, a team
 * or a service account.
 */
export interface IAssignmentHolder {
  /** `user`, `team` or `service_account`. */
  readonly type: "user" | "team" | "service_account";
  /** Id of the user, team or service account of the path. */
  readonly id: string;
}
