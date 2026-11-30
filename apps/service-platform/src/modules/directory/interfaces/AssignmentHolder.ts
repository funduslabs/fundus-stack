/**
 * A directory subject roles and permissions are given to: a user or a team.
 */
export interface AssignmentHolder {
  /** `user` or `team`. */
  readonly type: "user" | "team";
  /** Id of the user or team of the path. */
  readonly id: string;
}
