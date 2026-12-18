import type { IJsonApiResource } from "@fundusstack/server";
import type { TeamMemberReference } from "../interfaces/TeamMemberReference.ts";

/**
 * The resource identifier of a team member: `users` or `service-accounts`.
 */
export function toTeamMemberIdentifier(member: TeamMemberReference): IJsonApiResource {
  return { type: member.memberType === "user" ? "users" : "service-accounts", id: member.memberId };
}
