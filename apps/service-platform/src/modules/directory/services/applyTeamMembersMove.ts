import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { notFoundError } from "../../../errors/notFoundError.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IApplyTeamMembersMoveArgs } from "../interfaces/IApplyTeamMembersMoveArgs.ts";
import type { ITeam } from "../interfaces/ITeam.ts";
import { findTeamById } from "../repositories/findTeamById.ts";
import { listAncestorTeamIds } from "../repositories/listAncestorTeamIds.ts";
import { dropTeamMembers } from "./dropTeamMembers.ts";
import { lockTeamPair } from "./lockTeamPair.ts";
import { storeTeamMembers } from "./storeTeamMembers.ts";
import { toTeamMemberReference } from "./toTeamMemberReference.ts";

/**
 * The steps of a move of members inside its transaction: lock both teams, check that the caller holds what
 * the new team confers, take the members out of the one and put them into the other.
 *
 * @param context - The context of the request.
 * @param input - The transaction, the team, the document and the writes of access.
 * @returns The team the members left, or why they stay; the caller rolls back then.
 */
export async function applyTeamMembersMove(
  context: IRequestContext,
  input: IApplyTeamMembersMoveArgs,
): Promise<IResult<ITeam, IRequestError>> {
  const { transaction, teamId } = input;
  const { target, members: linkage } = input.document.data.relationships;
  const targetId = target.data.id;
  const locked = await lockTeamPair(context, { transaction, teamId, targetId });
  if (!locked.isOk) return locked;
  // The members get what the new team confers: nobody gives more than they hold.
  const ancestorIds = await listAncestorTeamIds(transaction, { teamId: targetId });
  const held = await input.access.assertTeamAccessHeld(context, {
    transaction,
    teamId: targetId,
    ancestorIds,
  });
  if (!held.isOk) return held;
  const members = linkage.data
    .map((identifier) => toTeamMemberReference(identifier))
    .filter((reference) => reference !== undefined);
  const removed = await dropTeamMembers(context, transaction, { teamId, members });
  const removedIds = new Set(removed.map(({ memberType, memberId }) => `${memberType}:${memberId}`));
  const missing = members.findIndex(
    ({ memberType, memberId }) => !removedIds.has(`${memberType}:${memberId}`),
  );
  if (missing !== -1) return err(notAMemberError(missing));
  await storeTeamMembers(context, transaction, { teamId: targetId, members });
  const team = await findTeamById(transaction, { teamId });
  return team === undefined ? err(notFoundError("The team")) : ok(team);
}

/** The `422` of an entry that is no direct member of the team. */
function notAMemberError(index: number): IRequestError {
  return {
    code: "validation_failed",
    detail: "Only direct members of the team can be moved.",
    source: { pointer: `/data/relationships/members/data/${index}` },
  };
}
