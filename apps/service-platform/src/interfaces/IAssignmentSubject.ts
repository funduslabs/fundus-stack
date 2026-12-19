/**
 * Who a role or permission is given to: a user, a team or a service account.
 */
export interface IAssignmentSubject {
  /** `user`, `team` or `service_account`. */
  readonly type: "user" | "team" | "service_account";
  /** Id of the user, team or service account. */
  readonly id: string;
}
