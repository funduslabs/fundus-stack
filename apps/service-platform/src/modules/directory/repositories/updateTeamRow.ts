import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { internalError } from "../../../services/internalError.ts";
import type { ITeam } from "../interfaces/ITeam.ts";
import type { IUpdateTeamRowArgs } from "../interfaces/IUpdateTeamRowArgs.ts";
import { directoryTeam } from "../tables/directoryTeam.ts";

/**
 * Changes a team and returns it as stored.
 *
 * @param transaction - The transaction of the team's tenant.
 * @param input - The id of the team and the columns to change.
 * @returns The updated team, or an internal error when it does not exist.
 */
export async function updateTeamRow(
  transaction: ITenantTransaction,
  input: IUpdateTeamRowArgs,
): Promise<IResult<ITeam, IRequestError>> {
  const [team] = await transaction.database
    .update(directoryTeam)
    .set({ ...input.changes, updatedAt: new Date() })
    .where(and(eq(directoryTeam.tenantId, transaction.tenantId), eq(directoryTeam.id, input.teamId)))
    .returning();
  if (team === undefined) return err(internalError(`Team ${input.teamId} was not found for the update.`));
  return ok(team);
}
