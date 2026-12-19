import { eq, sql } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ITeamId } from "../interfaces/ITeamId.ts";
import { directoryTeam } from "../tables/directoryTeam.ts";

/**
 * Lists a team and every team above it, up to the top-level team, with a
 * recursive query. The trees are acyclic, so it ends.
 *
 * @param transaction - The transaction whose tenant owns the team.
 * @param input - The id of the team to start from.
 * @returns The ids of the team and its ancestors; empty when the team does not exist.
 */
export async function listAncestorTeamIds(
  transaction: ITenantTransaction,
  input: ITeamId,
): Promise<string[]> {
  const rows = await transaction.database.execute<{ id: string }>(sql`
    with recursive ancestors (id, parent_id) as (
      select ${directoryTeam.id}, ${directoryTeam.parentId} from ${directoryTeam}
      where ${directoryTeam.tenantId} = ${transaction.tenantId} and ${eq(directoryTeam.id, input.teamId)}
      union
      select parent.id, parent.parent_id from ${directoryTeam} parent
      join ancestors on parent.id = ancestors.parent_id
      where parent.tenant_id = ${transaction.tenantId}
    )
    select id from ancestors`);
  return rows.map((row) => row.id);
}
