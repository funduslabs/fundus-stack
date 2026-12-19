import type { ITeamMember } from "../interfaces/ITeamMember.ts";

/**
 * The cursor value of a team member: its kind and id, `user:<id>`.
 *
 * @param member - The last membership row of a page.
 * @returns The cursor value.
 */
export function teamMemberSortValueOf(member: ITeamMember): string {
  return `${member.memberType}:${member.memberId}`;
}
