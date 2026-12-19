import type { ITeamMember } from "../interfaces/ITeamMember.ts";

/**
 * The cursor value of a team member: its kind and id, `user:<id>`.
 */
export function teamMemberSortValueOf(member: ITeamMember): string {
  return `${member.memberType}:${member.memberId}`;
}
