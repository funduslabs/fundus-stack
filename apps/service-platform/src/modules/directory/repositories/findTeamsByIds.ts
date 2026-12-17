import { and, asc, eq, inArray } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { Team } from "../interfaces/Team.ts";
import type { TeamIdsInput } from "../interfaces/TeamIdsInput.ts";
import { directoryTeam } from "../tables/directoryTeam.ts";

/**
 * The teams of the transaction's tenant with these ids, by id.
 */
export async function findTeamsByIds(transaction: TenantTransaction, input: TeamIdsInput): Promise<Team[]> {
  if (input.teamIds.length === 0) return [];
  return transaction.database
    .select()
    .from(directoryTeam)
    .where(
      and(eq(directoryTeam.tenantId, transaction.tenantId), inArray(directoryTeam.id, [...input.teamIds])),
    )
    .orderBy(asc(directoryTeam.id));
}
