import type { ITeamMembersListProps } from "./ITeamMembersListProps.ts";

/** Props of `MoreTeamMembers`. */
export interface IMoreTeamMembersProps extends Pick<ITeamMembersListProps, "members"> {
  /** Extra classes of the button. */
  readonly className?: string;
}
