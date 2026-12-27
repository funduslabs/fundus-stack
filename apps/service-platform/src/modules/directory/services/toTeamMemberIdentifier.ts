import type { IJsonApiResource } from "@fundusstack/server-sdk/http";
import type { ITeamMemberReference } from "../interfaces/ITeamMemberReference.ts";

/**
 * The resource identifier of a team member: `users` or `service-accounts`.
 *
 * @param member - The kind and id of the member.
 * @returns The identifier for the linkage of the members relationship.
 */
export function toTeamMemberIdentifier(member: ITeamMemberReference): IJsonApiResource {
  return { type: member.memberType === "user" ? "users" : "service-accounts", id: member.memberId };
}
