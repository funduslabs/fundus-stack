import { err, type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../interfaces/TenantTransaction.ts";
import { internalError } from "../../../services/internalError.ts";
import type { Team } from "../interfaces/Team.ts";
import type { UpdateTeamRowInput } from "../interfaces/UpdateTeamRowInput.ts";
import { directoryTeam } from "../tables/directoryTeam.ts";

/**
 * Changes a team and returns it as stored.
 */
export async function updateTeamRow(
  transaction: TenantTransaction,
  input: UpdateTeamRowInput,
): Promise<IResult<Team, IRequestError>> {
  const [team] = await transaction.database
    .update(directoryTeam)
    .set({ ...input.changes, updatedAt: new Date() })
    .where(and(eq(directoryTeam.tenantId, transaction.tenantId), eq(directoryTeam.id, input.teamId)))
    .returning();
  if (team === undefined) return err(internalError(`Team ${input.teamId} was not found for the update.`));
  return ok(team);
}
