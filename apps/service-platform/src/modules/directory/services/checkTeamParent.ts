import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ICheckTeamParentArgs } from "../interfaces/ICheckTeamParentArgs.ts";
import { findTeamById } from "../repositories/findTeamById.ts";
import { listAncestorTeamIds } from "../repositories/listAncestorTeamIds.ts";

const PARENT_POINTER = "/data/relationships/parent/data";

/**
 * Checks a team's new parent: it must exist (`422`) and must be neither
 * the team itself nor one of its subteams (`409` `team_cycle`).
 *
 * @param _context - The context of the request.
 * @param input - The transaction, the team (none for a new one) and the parent.
 * @returns Nothing, or why the parent is refused.
 */
export async function checkTeamParent(
  _context: IRequestContext,
  input: ICheckTeamParentArgs,
): Promise<IResult<void, IRequestError>> {
  if (input.parentId === null) return ok(undefined);
  const parent = await findTeamById(input.transaction, { teamId: input.parentId });
  if (parent === undefined) {
    return err({
      code: "validation_failed",
      detail: "The parent team does not exist.",
      source: { pointer: PARENT_POINTER },
    });
  }
  if (input.teamId === undefined) return ok(undefined);
  const ancestors = await listAncestorTeamIds(input.transaction, { teamId: parent.id });
  if (!ancestors.includes(input.teamId)) return ok(undefined);
  return err({
    code: "team_cycle",
    detail: "A team cannot be inside itself or one of its subteams.",
    source: { pointer: PARENT_POINTER },
  });
}
