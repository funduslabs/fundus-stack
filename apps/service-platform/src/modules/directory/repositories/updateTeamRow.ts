import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { Team } from "../interfaces/Team.ts";
import type { UpdateTeamRowInput } from "../interfaces/UpdateTeamRowInput.ts";
import { directoryTeam } from "../tables/directoryTeam.ts";

/**
 * Changes a team and returns it as stored.
 */
export async function updateTeamRow(
  transaction: TenantTransaction,
  input: UpdateTeamRowInput,
): Promise<Team> {
  const [team] = await transaction.database
    .update(directoryTeam)
    .set({ ...input.changes, updatedAt: new Date() })
    .where(and(eq(directoryTeam.tenantId, transaction.tenantId), eq(directoryTeam.id, input.teamId)))
    .returning();
  if (team === undefined) throw new Error(`Team ${input.teamId} was not found for the update.`);
  return team;
}
