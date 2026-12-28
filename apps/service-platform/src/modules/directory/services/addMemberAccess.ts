import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IAddMemberAccessArgs } from "../interfaces/IAddMemberAccessArgs.ts";
import type { IListedTeamMember } from "../interfaces/IListedTeamMember.ts";
import { findTeamIdsOfMembers } from "../repositories/findTeamIdsOfMembers.ts";
import { listTeamLines } from "../repositories/listTeamLines.ts";

/**
 * Completes members with the roles and permissions they are given, directly
 * and by all their teams; absent without `platform.view_access`.
 *
 * @param context - The context of the request.
 * @param input - The members, the transaction and the operations of access.
 * @returns The members, in the same order, or the error of the check.
 */
export async function addMemberAccess(
  context: IRequestContext,
  input: IAddMemberAccessArgs,
): Promise<IResult<IListedTeamMember[], IRequestError>> {
  const { transaction, members } = input;
  const teamIdsOf = new Map<string, readonly string[]>();
  for (const memberType of ["user", "service_account"] as const) {
    const memberIds = members.filter((row) => row.memberType === memberType).map((row) => row.memberId);
    const found = await findTeamIdsOfMembers(transaction, { memberType, memberIds });
    for (const [id, teamIds] of found) teamIdsOf.set(id, teamIds);
  }
  const lines = await listTeamLines(transaction, { teamIds: [...new Set([...teamIdsOf.values()].flat())] });
  const access = await input.access.listPrincipalAccess(context, {
    transaction,
    principals: members.map(({ memberId: id }) => {
      const teamIds = teamIdsOf.get(id) ?? [];
      const line = teamIds.flatMap((teamId) => lines.get(teamId) ?? []);
      return { id, teamIds, ancestorIds: line.filter((teamId) => !teamIds.includes(teamId)) };
    }),
  });
  if (!access.isOk) return access;
  return ok(
    members.map((member) => {
      const given = access.value.get(member.memberId);
      return given === undefined ? member : { ...member, access: given };
    }),
  );
}
