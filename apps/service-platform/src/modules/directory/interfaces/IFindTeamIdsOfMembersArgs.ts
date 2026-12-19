/**
 * Members of one kind whose teams are read.
 */
export interface IFindTeamIdsOfMembersArgs {
  /** `user` or `service_account`. */
  readonly memberType: "user" | "service_account";
  /** Ids of the users or service accounts. */
  readonly memberIds: readonly string[];
}
