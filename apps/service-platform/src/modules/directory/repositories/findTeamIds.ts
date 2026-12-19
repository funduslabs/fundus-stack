import { and, eq, inArray } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ITeamIds } from "../interfaces/ITeamIds.ts";
import { directoryTeam } from "../tables/directoryTeam.ts";

/**
 * Of the given ids, those of existing teams of the transaction's tenant.
 */
export async function findTeamIds(transaction: ITenantTransaction, input: ITeamIds): Promise<string[]> {
  if (input.teamIds.length === 0) return [];
  const rows = await transaction.database
    .select({ id: directoryTeam.id })
    .from(directoryTeam)
    .where(
      and(eq(directoryTeam.tenantId, transaction.tenantId), inArray(directoryTeam.id, [...input.teamIds])),
    );
  return rows.map((row) => row.id);
}
