/**
 * One member, by kind and id, whose team memberships go away.
 */
export interface MemberReferenceInput {
  /** `user` or `service_account`. */
  readonly memberType: "user" | "service_account";
  /** Id of the user or service account. */
  readonly memberId: string;
}
