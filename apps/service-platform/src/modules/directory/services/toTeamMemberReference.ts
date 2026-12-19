import type { IResourceIdentifier } from "../../../interfaces/IResourceIdentifier.ts";
import type { ITeamMemberReference } from "../interfaces/ITeamMemberReference.ts";

/**
 * The team member a resource identifier names, or `undefined` when its
 * type cannot be a member (only `users` and `service-accounts` can).
 *
 * @param identifier - An entry of the request's members linkage.
 * @returns The kind and id of the member, or `undefined`.
 */
export function toTeamMemberReference(identifier: IResourceIdentifier): ITeamMemberReference | undefined {
  if (identifier.type === "users") return { memberType: "user", memberId: identifier.id };
  if (identifier.type === "service-accounts")
    return { memberType: "service_account", memberId: identifier.id };
  return undefined;
}
