import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IUser } from "../../../interfaces/IUser.ts";
import { subjectOf } from "../../../services/subjectOf.ts";
import type { ICollectedIncludes } from "../interfaces/ICollectedIncludes.ts";
import type { ICollectIncludes } from "../interfaces/ICollectIncludes.ts";
import type { IAccessLinkage } from "../interfaces/IAccessLinkage.ts";
import type { IUserLinkageOfArgs } from "../interfaces/IUserLinkageOfArgs.ts";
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
  context: IRequestContext,
  input: ICollectIncludes<IUser>,
): Promise<IResult<ICollectedIncludes, IRequestError>> {
  const { transaction, resources: users, visibility } = input;
  const caller = subjectOf(context);
  const teamsOf = visibility.wanted.has("teams")
    ? await findTeamIdsOfMembers(transaction, { memberType: "user", memberIds: users.map((user) => user.id) })
    : new Map<string, string[]>();
  const relationships = new Map<string, Readonly<Record<string, unknown>>>();
  const roleIds: string[] = [];
  const permissionIds: string[] = [];
  for (const user of users) {
    const linkage = await userLinkageOf(context, {
      transaction,
      userId: user.id,
      teamIds: teamsOf.get(user.id) ?? [],
      visibility,
      isItself: caller?.id === user.id,
    });
    if (!linkage.isOk) return linkage;
    relationships.set(user.id, linkage.value.linkage);
    roleIds.push(...linkage.value.roleIds);
    permissionIds.push(...linkage.value.permissionIds);
  }
  const teamIds = [...teamsOf.values()].flat();
  const included = await includedResourcesOf(context, { transaction, userIds: [], teamIds, roleIds });
  return included.isOk ? ok({ relationships, included: included.value, permissionIds }) : included;
}

/**
 * The requested relationships of one user: its teams (seen with
 * `platform.view_directory` or by the user itself) and its access (seen
 * with `platform.view_access` or by the user itself).
 *
 * @param context - The context of the request.
 * @param input - The transaction, the user, its teams and the visibility.
 * @returns The linkage with the roles and permissions it names, or why it cannot be read.
 */
async function userLinkageOf(
  context: IRequestContext,
  input: IUserLinkageOfArgs,
): Promise<IResult<IAccessLinkage, IRequestError>> {
  const { transaction, userId, teamIds, visibility, isItself } = input;
  const teams =
    visibility.wanted.has("teams") && (visibility.canViewDirectory || isItself)
      ? { teams: { data: teamIds.map((id) => ({ type: "teams", id })) } }
      : {};
  if (!visibility.canViewAccess && !isItself) return ok({ linkage: teams, roleIds: [], permissionIds: [] });
  const subject = { type: "user" as const, id: userId };
  const access = await accessLinkageOf(context, { transaction, subject, wanted: visibility.wanted });
  if (!access.isOk) return access;
  return ok({ ...access.value, linkage: { ...teams, ...access.value.linkage } });
}
