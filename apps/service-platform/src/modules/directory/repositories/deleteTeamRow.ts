import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ITeamId } from "../interfaces/ITeamId.ts";
import { directoryTeam } from "../tables/directoryTeam.ts";

/**
 * Deletes a team; its member rows go with it (`on delete cascade`).
 */
export async function deleteTeamRow(transaction: ITenantTransaction, input: ITeamId): Promise<void> {
  await transaction.database
    .delete(directoryTeam)
    .where(and(eq(directoryTeam.tenantId, transaction.tenantId), eq(directoryTeam.id, input.teamId)));
}
