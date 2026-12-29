import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ICheckTeamUpdateArgs } from "../interfaces/ICheckTeamUpdateArgs.ts";
import type { ITeamChanges } from "../interfaces/ITeamChanges.ts";
import { findTeamByExternalId } from "../repositories/findTeamByExternalId.ts";
import { checkTeamMove } from "./checkTeamMove.ts";
import { externalIdTakenError } from "./externalIdTakenError.ts";
import { lockedTeamFieldOf } from "./lockedTeamFieldOf.ts";
import { managedExternallyError } from "./managedExternallyError.ts";
import { parentIdOf } from "./parentIdOf.ts";
import { teamChangesOf } from "./teamChangesOf.ts";

/**
 * The changes a team document makes to a team, refused where the rules
 * forbid them: a field the team's connector maintains (`409`
 * `managed_externally`), a taken `externalId` (`409`), a parent that is no
 * team or does not exist (`422`) or lies inside the team (`409` `team_cycle`),
 * or a move below teams that pass on access the caller does not hold
 * (`403` `permission_not_held`).
 *
 * @param context - The context of the request.
 * @param input - The transaction, the locked team, the document and the writes of access.
 * @returns The changes, or why they are refused.
 */
export async function checkTeamUpdate(
  context: IRequestContext,
  input: ICheckTeamUpdateArgs,
): Promise<IResult<ITeamChanges, IRequestError>> {
  const { transaction, team } = input;
  const { attributes, relationships } = input.document.data;
  const parentId = parentIdOf(relationships?.parent);
  if (!parentId.isOk) return parentId;
  const changes = teamChangesOf(team, attributes, parentId.value);
  const locked = lockedTeamFieldOf(team, changes);
  if (locked !== undefined) return err(managedExternallyError("team", locked));
  if (typeof changes.externalId === "string") {
    const holder = await findTeamByExternalId(transaction, { externalId: changes.externalId });
    if (holder !== undefined) return err(externalIdTakenError("team"));
  }
  if (changes.parentId === undefined) return ok(changes);
  const move = await checkTeamMove(context, {
    transaction,
    teamId: team.id,
    parentId: changes.parentId,
    access: input.access,
  });
  return move.isOk ? ok(changes) : move;
}
