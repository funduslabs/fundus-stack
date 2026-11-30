import type { ResourceIdentifier } from "../../../generated/interfaces/ResourceIdentifier.ts";
import type { TeamMemberReference } from "../interfaces/TeamMemberReference.ts";

/**
 * The team member a resource identifier names, or `undefined` when its
 * type cannot be a member (only `users` and `service-accounts` can).
 */
export function toTeamMemberReference(identifier: ResourceIdentifier): TeamMemberReference | undefined {
  if (identifier.type === "users") return { memberType: "user", memberId: identifier.id };
  if (identifier.type === "service-accounts")
    return { memberType: "service_account", memberId: identifier.id };
  return undefined;
}
