import { eq, sql } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { TeamIdInput } from "../interfaces/TeamIdInput.ts";
import { directoryTeam } from "../tables/directoryTeam.ts";

/**
 * Lists a team and every team above it, up to the top-level team, with a
 * recursive query. The trees are acyclic, so it ends.
 */
export async function listAncestorTeamIds(
  transaction: TenantTransaction,
  input: TeamIdInput,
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
