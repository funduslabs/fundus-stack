import { type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { User } from "../../../interfaces/User.ts";
import { subjectOf } from "../../../services/subjectOf.ts";
import type { CollectedIncludes } from "../interfaces/CollectedIncludes.ts";
import type { CollectIncludesInput } from "../interfaces/CollectIncludesInput.ts";
import { findTeamIdsOfMembers } from "../repositories/findTeamIdsOfMembers.ts";
import { accessLinkageOf } from "./accessLinkageOf.ts";
import { includedResourcesOf } from "./includedResourcesOf.ts";

/**
 * Reads the relationships of users that `include` asks for in their
 * transaction: their teams (seen with `platform.view_directory` or by the
 * user itself) and their access (`accessLinkageOf`, seen with
 * `platform.view_access` or by the user itself), with the teams and roles
 * they name.
 *
 * @param context - The context of the request.
 * @param input - The transaction, the users and the visibility.
 * @returns The linkage, the included teams and roles and the permissions named, or why they cannot be read.
 */
export async function collectUserIncludes(
  context: RequestContext,
  input: CollectIncludesInput<User>,
): Promise<IResult<CollectedIncludes, IRequestError>> {
  const { transaction, resources: users, visibility } = input;
  const caller = subjectOf(context);
  const teamsOf = visibility.wanted.has("teams")
    ? await findTeamIdsOfMembers(transaction, { memberType: "user", memberIds: users.map((user) => user.id) })
    : new Map<string, string[]>();
  const relationships = new Map<string, Record<string, unknown>>();
  const roleIds: string[] = [];
  const permissionIds: string[] = [];
  for (const user of users) {
    const isItself = caller?.id === user.id;
    const linkage: Record<string, unknown> = {};
    if (visibility.wanted.has("teams") && (visibility.canViewDirectory || isItself)) {
      linkage["teams"] = { data: (teamsOf.get(user.id) ?? []).map((id) => ({ type: "teams", id })) };
    }
    relationships.set(user.id, linkage);
    if (!visibility.canViewAccess && !isItself) continue;
    const subject = { type: "user" as const, id: user.id };
    const access = await accessLinkageOf(context, { transaction, subject, wanted: visibility.wanted });
    if (!access.isOk) return access;
    Object.assign(linkage, access.value.linkage);
    roleIds.push(...access.value.roleIds);
    permissionIds.push(...access.value.permissionIds);
  }
  const teamIds = [...teamsOf.values()].flat();
  const included = await includedResourcesOf(context, { transaction, userIds: [], teamIds, roleIds });
  return included.isOk ? ok({ relationships, included: included.value, permissionIds }) : included;
}
