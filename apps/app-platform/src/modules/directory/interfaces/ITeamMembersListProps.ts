import type { IPlatformPage, ITeamMember } from "@fundusstack/platform-sdk";
import type { InfiniteData, UseInfiniteQueryResult } from "@tanstack/react-query";
import type { ITeamMembersSectionProps } from "./ITeamMembersSectionProps.ts";

/** Props of `TeamMembersList`. */
export interface ITeamMembersListProps extends ITeamMembersSectionProps {
  /** The query of the team's members. */
  readonly members: UseInfiniteQueryResult<InfiniteData<IPlatformPage<ITeamMember>, string | undefined>>;
  /** The members of every page read so far. */
  readonly rows: readonly ITeamMember[];
}
