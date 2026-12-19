/**
 * A member of a team by kind and id.
 */
export interface ITeamMemberReference {
  /** `user` or `service_account`. */
  readonly memberType: "user" | "service_account";
  /** Id of the user or service account. */
  readonly memberId: string;
}
