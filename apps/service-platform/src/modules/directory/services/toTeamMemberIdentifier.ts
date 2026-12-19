import type { IJsonApiResource } from "@fundusstack/server";
import type { ITeamMemberReference } from "../interfaces/ITeamMemberReference.ts";

/**
 * The resource identifier of a team member: `users` or `service-accounts`.
 */
export function toTeamMemberIdentifier(member: ITeamMemberReference): IJsonApiResource {
  return { type: member.memberType === "user" ? "users" : "service-accounts", id: member.memberId };
}
