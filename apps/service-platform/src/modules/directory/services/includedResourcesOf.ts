import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IJsonApiResource, IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { findRoleRows } from "../../../repositories/findRoleRows.ts";
import { loadRoles } from "../../../services/loadRoles.ts";
import { toRoleResource } from "../../../services/toRoleResource.ts";
import { toUserResource } from "../../../services/toUserResource.ts";
import type { IIncludedResourcesOfArgs } from "../interfaces/IIncludedResourcesOfArgs.ts";
import { findTeamsByIds } from "../repositories/findTeamsByIds.ts";
import { findUsersByIds } from "../repositories/findUsersByIds.ts";
import { toTeamResource } from "./toTeamResource.ts";

/**
 * The users, teams and roles a linkage names, as included resources, once
 * each, in this order.
 *
 * @param context - The context of the request.
 * @param input - The transaction and the ids.
 * @returns The resources, or why the roles cannot be loaded.
 */
export async function includedResourcesOf(
  context: IRequestContext,
  input: IIncludedResourcesOfArgs,
): Promise<IResult<IJsonApiResource[], IRequestError>> {
  const { transaction } = input;
  const users = await findUsersByIds(transaction, { userIds: [...new Set(input.userIds)] });
  const teams = await findTeamsByIds(transaction, { teamIds: [...new Set(input.teamIds)] });
  const rows = await findRoleRows(transaction, { roleIds: [...new Set(input.roleIds)] });
  const roles = await loadRoles(context, { transaction, rows });
  if (!roles.isOk) return roles;
  return ok([
    ...users.map((user) => toUserResource(context, user)),
    ...teams.map((team) => toTeamResource(context, team)),
    ...roles.value.map((role) => toRoleResource(context, role)),
  ]);
}
