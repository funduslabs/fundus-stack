import type { ITeamMember } from "@fundusstack/platform-sdk";

/** Props of `RemoveTeamMemberButton`. */
export interface IRemoveTeamMemberButtonProps {
  /** The member. */
  readonly member: ITeamMember;
  /** The member's name. */
  readonly name: string;
  /** Whether a removal waits for the platform. */
  readonly isRemoving: boolean;
  /** Removes the member. */
  readonly onRemove: (member: ITeamMember) => void;
}
