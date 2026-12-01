/**
 * A member of a team by kind and id.
 */
export interface TeamMemberReference {
  /** `user` or `service_account`. */
  readonly memberType: "user" | "service_account";
  /** Id of the user (`usr_…`) or service account. */
  readonly memberId: string;
}
