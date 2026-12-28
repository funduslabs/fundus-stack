import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ICheckTeamMoveArgs } from "../interfaces/ICheckTeamMoveArgs.ts";
import { listAncestorTeamIds } from "../repositories/listAncestorTeamIds.ts";
import { checkTeamParent } from "./checkTeamParent.ts";

/**
 * Checks the move of a team to another parent: the parent must be possible
 * (`checkTeamParent`), and the caller must hold everything the team newly
 * inherits there (`403` `permission_not_held`). What it inherits already
 * is not checked again, and the top level gives nothing.
 *
 * @param context - The context of the request.
 * @param input - The transaction, the team, the parent and the writes of access.
 * @returns Nothing, or why the move is refused.
 */
export async function checkTeamMove(
  context: IRequestContext,
  input: ICheckTeamMoveArgs,
): Promise<IResult<void, IRequestError>> {
  const { transaction, teamId, parentId } = input;
  const parent = await checkTeamParent(context, { transaction, teamId, parentId });
  if (!parent.isOk) return parent;
  if (parentId === null) return ok(undefined);
  const current = new Set(await listAncestorTeamIds(transaction, { teamId }));
  const next = await listAncestorTeamIds(transaction, { teamId: parentId });
  const ancestorIds = next.filter((id) => !current.has(id));
  return input.access.assertInheritedAccessHeld(context, { transaction, ancestorIds });
}
