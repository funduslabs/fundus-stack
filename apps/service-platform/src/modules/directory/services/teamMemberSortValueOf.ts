import type { TeamMember } from "../interfaces/TeamMember.ts";

/**
 * The cursor value of a team member: its kind and id, `user:<id>`.
 */
export function teamMemberSortValueOf(member: TeamMember): string {
  return `${member.memberType}:${member.memberId}`;
}
