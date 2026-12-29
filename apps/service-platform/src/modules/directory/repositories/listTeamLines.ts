import { inArray, sql } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ITeamIds } from "../interfaces/ITeamIds.ts";
import { directoryTeam } from "../tables/directoryTeam.ts";

/**
 * Lists several teams, each with every team above it, up to the top-level
 * team, in one recursive query. The trees are acyclic, so it ends.
 *
 * @param transaction - The transaction whose tenant owns the teams.
 * @param input - The teams to start from; none queries nothing.
 * @returns The ids of each team and its ancestors, by the id of the team.
 */
export async function listTeamLines(
  transaction: ITenantTransaction,
  input: ITeamIds,
): Promise<ReadonlyMap<string, readonly string[]>> {
  const lines = new Map<string, string[]>();
  if (input.teamIds.length === 0) return lines;
  const rows = await transaction.database.execute<{ team_id: string; id: string }>(sql`
    with recursive lines (team_id, id, parent_id) as (
      select ${directoryTeam.id}, ${directoryTeam.id}, ${directoryTeam.parentId} from ${directoryTeam}
      where ${directoryTeam.tenantId} = ${transaction.tenantId}
        and ${inArray(directoryTeam.id, [...input.teamIds])}
      union
      select lines.team_id, parent.id, parent.parent_id from ${directoryTeam} parent
      join lines on parent.id = lines.parent_id
      where parent.tenant_id = ${transaction.tenantId}
    )
    select team_id, id from lines`);
  for (const row of rows) lines.set(row.team_id, [...(lines.get(row.team_id) ?? []), row.id]);
  return lines;
}
