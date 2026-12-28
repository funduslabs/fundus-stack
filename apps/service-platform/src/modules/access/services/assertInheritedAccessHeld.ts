import type { IResult } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IAssertInheritedAccessHeldArgs } from "../../../interfaces/IAssertInheritedAccessHeldArgs.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { assertAssignmentsHeld } from "./assertAssignmentsHeld.ts";
import { listTeamAssignmentRows } from "../../../repositories/listTeamAssignmentRows.ts";

/**
 * Refuses with `403` `permission_not_held` unless the caller holds
 * everything a team inherits from the teams it moves below, so that moving
 * a team escalates nothing: their roles and permissions given with
 * `shouldIncludeSubteams`. Only owners move a team to where it inherits the
 * `owner` role.
 *
 * @param context - The request.
 * @param input - The teams that are newly above the team, and the transaction.
 * @returns Nothing, or the refusal.
 */
export async function assertInheritedAccessHeld(
  context: IRequestContext,
  input: IAssertInheritedAccessHeldArgs,
): Promise<IResult<void, IRequestError>> {
  const { transaction } = input;
  const given = await listTeamAssignmentRows(transaction, { teamIds: input.ancestorIds });
  const assignments = given.filter((row) => row.shouldIncludeSubteams);
  return assertAssignmentsHeld(context, { transaction, assignments });
}
