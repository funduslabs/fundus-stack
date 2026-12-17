import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { Team } from "../interfaces/Team.ts";
import type { TeamIdInput } from "../interfaces/TeamIdInput.ts";
import { directoryTeam } from "../tables/directoryTeam.ts";

/**
 * Finds a team of the transaction's tenant by id.
 */
export async function findTeamById(
  transaction: TenantTransaction,
  input: TeamIdInput,
): Promise<Team | undefined> {
  const [team] = await transaction.database
    .select()
    .from(directoryTeam)
    .where(and(eq(directoryTeam.tenantId, transaction.tenantId), eq(directoryTeam.id, input.teamId)))
    .limit(1);
  return team;
}
