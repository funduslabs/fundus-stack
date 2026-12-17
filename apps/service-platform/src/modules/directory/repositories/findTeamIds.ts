import { and, eq, inArray } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { TeamIdsInput } from "../interfaces/TeamIdsInput.ts";
import { directoryTeam } from "../tables/directoryTeam.ts";

/**
 * Of the given ids, those of existing teams of the transaction's tenant.
 */
export async function findTeamIds(transaction: TenantTransaction, input: TeamIdsInput): Promise<string[]> {
  if (input.teamIds.length === 0) return [];
  const rows = await transaction.database
    .select({ id: directoryTeam.id })
    .from(directoryTeam)
    .where(
      and(eq(directoryTeam.tenantId, transaction.tenantId), inArray(directoryTeam.id, [...input.teamIds])),
    );
  return rows.map((row) => row.id);
}
