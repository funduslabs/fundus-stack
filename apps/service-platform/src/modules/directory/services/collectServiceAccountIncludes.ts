import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IServiceAccount } from "../../../interfaces/IServiceAccount.ts";
import { subjectOf } from "../../../services/subjectOf.ts";
import type { ICollectedIncludes } from "../interfaces/ICollectedIncludes.ts";
import type { ICollectIncludes } from "../interfaces/ICollectIncludes.ts";
import type { IServiceAccountLinkage } from "../interfaces/IServiceAccountLinkage.ts";
import type { IServiceAccountLinkageOfArgs } from "../interfaces/IServiceAccountLinkageOfArgs.ts";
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
  context: IRequestContext,
  input: ICollectIncludes<IServiceAccount>,
): Promise<IResult<ICollectedIncludes, IRequestError>> {
  const { transaction, resources, visibility } = input;
  const { wanted } = visibility;
  const caller = subjectOf(context);
  const memberIds = resources.map((serviceAccount) => serviceAccount.id);
  const teamsOf = wanted.has("teams")
    ? await findTeamIdsOfMembers(transaction, { memberType: "service_account", memberIds })
    : new Map<string, string[]>();
  const relationships = new Map<string, Readonly<Record<string, unknown>>>();
  const ids = { userIds: new Array<string>(), teamIds: new Array<string>(), roleIds: new Array<string>() };
  const permissionIds: string[] = [];
  for (const serviceAccount of resources) {
    const linkage = await serviceAccountLinkageOf(context, {
      transaction,
      serviceAccount,
      teamIds: teamsOf.get(serviceAccount.id) ?? [],
      visibility,
      isItself: caller?.type === "service_account" && caller.id === serviceAccount.id,
    });
    if (!linkage.isOk) return linkage;
    relationships.set(serviceAccount.id, linkage.value.linkage);
    ids.userIds.push(...linkage.value.userIds);
    ids.teamIds.push(...linkage.value.teamIds);
    ids.roleIds.push(...linkage.value.roleIds);
    permissionIds.push(...linkage.value.permissionIds);
  }
  const included = await includedResourcesOf(context, { transaction, ...ids });
  return included.isOk ? ok({ relationships, included: included.value, permissionIds }) : included;
}

/**
 * The requested relationships of one service account: its owner and teams
 * (seen with `platform.view_directory` or by the account itself) and its
 * access (seen with `platform.view_access` or by the account itself).
 *
 * @param context - The context of the request.
 * @param input - The transaction, the service account, its teams and the visibility.
 * @returns The linkage with the users, teams, roles and permissions it names, or why it cannot be read.
 */
async function serviceAccountLinkageOf(
  context: IRequestContext,
  input: IServiceAccountLinkageOfArgs,
): Promise<IResult<IServiceAccountLinkage, IRequestError>> {
  const { transaction, serviceAccount, visibility, isItself } = input;
  const { wanted } = visibility;
  const seesDirectory = visibility.canViewDirectory || isItself;
  const teamIds = seesDirectory ? input.teamIds : [];
  const named = { userIds: seesDirectory && wanted.has("owner") ? [serviceAccount.ownerId] : [], teamIds };
  const teams =
    seesDirectory && wanted.has("teams")
      ? { teams: { data: teamIds.map((id) => ({ type: "teams", id })) } }
      : {};
  if (!visibility.canViewAccess && !isItself)
    return ok({ ...named, linkage: teams, roleIds: [], permissionIds: [] });
  const subject = { type: "service_account" as const, id: serviceAccount.id };
  const access = await accessLinkageOf(context, { transaction, subject, wanted });
  if (!access.isOk) return access;
  return ok({ ...named, ...access.value, linkage: { ...teams, ...access.value.linkage } });
}
