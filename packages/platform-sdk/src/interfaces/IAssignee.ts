/** Who a role or permission is assigned to directly. */
export interface IAssignee {
  /** `users`, `teams` or `service-accounts`. */
  readonly type: "users" | "teams" | "service-accounts";
  /** The id of the user, team or service account. */
  readonly id: string;
  /** Teams only: the assignment also applies to the members of every subteam. */
  readonly shouldIncludeSubteams: boolean;
  /** When it was assigned, when the platform says. */
  readonly assignedAt?: string;
}
