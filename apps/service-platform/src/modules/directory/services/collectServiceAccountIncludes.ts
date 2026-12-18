import { type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { ServiceAccount } from "../../../interfaces/ServiceAccount.ts";
import { subjectOf } from "../../../services/subjectOf.ts";
import type { CollectedIncludes } from "../interfaces/CollectedIncludes.ts";
import type { CollectIncludesInput } from "../interfaces/CollectIncludesInput.ts";
import { findTeamIdsOfMembers } from "../repositories/findTeamIdsOfMembers.ts";
import { accessLinkageOf } from "./accessLinkageOf.ts";
import { includedResourcesOf } from "./includedResourcesOf.ts";

/**
 * Reads the relationships of service accounts that `include` asks for in
 * their transaction: their owners and teams (seen with
 * `platform.view_directory` or by the account itself) and their access
 * (`accessLinkageOf`, seen with `platform.view_access` or by the account
 * itself), with the users, teams and roles they name.
 *
 * @param context - The context of the request.
 * @param input - The transaction, the service accounts and the visibility.
 * @returns The linkage, the included resources and the permissions named, or why they cannot be read.
 */
export async function collectServiceAccountIncludes(
  context: RequestContext,
  input: CollectIncludesInput<ServiceAccount>,
): Promise<IResult<CollectedIncludes, IRequestError>> {
  const { transaction, resources, visibility } = input;
  const { wanted } = visibility;
  const caller = subjectOf(context);
  const memberIds = resources.map((serviceAccount) => serviceAccount.id);
  const teamsOf = wanted.has("teams")
    ? await findTeamIdsOfMembers(transaction, { memberType: "service_account", memberIds })
    : new Map<string, string[]>();
  const relationships = new Map<string, Record<string, unknown>>();
  const ids = { userIds: new Array<string>(), teamIds: new Array<string>(), roleIds: new Array<string>() };
  const permissionIds: string[] = [];
  for (const serviceAccount of resources) {
    const isItself = caller?.type === "service_account" && caller.id === serviceAccount.id;
    const linkage: Record<string, unknown> = {};
    relationships.set(serviceAccount.id, linkage);
    if (visibility.canViewDirectory || isItself) {
      if (wanted.has("owner")) ids.userIds.push(serviceAccount.ownerId);
      const teamIds = teamsOf.get(serviceAccount.id) ?? [];
      ids.teamIds.push(...teamIds);
      if (wanted.has("teams")) linkage["teams"] = { data: teamIds.map((id) => ({ type: "teams", id })) };
    }
    if (!visibility.canViewAccess && !isItself) continue;
    const subject = { type: "service_account" as const, id: serviceAccount.id };
    const access = await accessLinkageOf(context, { transaction, subject, wanted });
    if (!access.isOk) return access;
    Object.assign(linkage, access.value.linkage);
    ids.roleIds.push(...access.value.roleIds);
    permissionIds.push(...access.value.permissionIds);
  }
  const included = await includedResourcesOf(context, { transaction, ...ids });
  return included.isOk ? ok({ relationships, included: included.value, permissionIds }) : included;
}
