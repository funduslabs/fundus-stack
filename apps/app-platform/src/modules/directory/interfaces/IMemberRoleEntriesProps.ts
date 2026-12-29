import type { ITeamMemberRole } from "@fundusstack/platform-sdk";

/** Props of `MemberRoleEntries`. */
export interface IMemberRoleEntriesProps {
  /** The roles of the member. */
  readonly roles: readonly ITeamMemberRole[];
}
