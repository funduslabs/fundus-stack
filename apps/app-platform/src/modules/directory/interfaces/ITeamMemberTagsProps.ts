import type { ITeamMemberAccess } from "@fundusstack/platform-sdk";

/** Props of `TeamMemberTags`. */
export interface ITeamMemberTagsProps {
  /** The roles and permissions the member is given. */
  readonly access: ITeamMemberAccess;
}
