import type { IResult } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IAssertTeamAccessHeldArgs } from "../../../interfaces/IAssertTeamAccessHeldArgs.ts";
import { assertAssignmentsHeld } from "./assertAssignmentsHeld.ts";
import { listTeamAssignmentRows } from "../../../repositories/listTeamAssignmentRows.ts";

/**
 * Refuses with `403` `permission_not_held` unless the caller holds
 * everything a new member of the team gets, so that adding a member
 * escalates nothing: the roles and permissions given to the team, and those
 * given to the teams above it with `shouldIncludeSubteams`. Only owners add
 * members to a team that confers the `owner` role.
 *
 * @param context - The request.
 * @param input - The team, the teams above it and the transaction.
 * @returns Nothing, or the refusal.
 */
export async function assertTeamAccessHeld(
  context: IRequestContext,
  input: IAssertTeamAccessHeldArgs,
): Promise<IResult<void, IRequestError>> {
  const { transaction, teamId } = input;
  const given = await listTeamAssignmentRows(transaction, { teamIds: [teamId, ...input.ancestorIds] });
  const assignments = given.filter((row) => row.subjectId === teamId || row.shouldIncludeSubteams);
  return assertAssignmentsHeld(context, { transaction, assignments });
}
