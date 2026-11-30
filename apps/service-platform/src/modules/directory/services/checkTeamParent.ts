import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { ParentCheckInput } from "../interfaces/ParentCheckInput.ts";
import type { TeamRefusal } from "../interfaces/TeamRefusal.ts";
import { findTeamById } from "../repositories/findTeamById.ts";
import { listAncestorTeamIds } from "../repositories/listAncestorTeamIds.ts";

/**
 * Checks a team's new parent: it must exist (`unknown_parent`) and must be
 * neither the team itself nor one of its subteams (`team_cycle`).
 */
export async function checkTeamParent(
  _context: RequestContext,
  input: ParentCheckInput,
): Promise<TeamRefusal | undefined> {
  if (input.parentId === null) return undefined;
  const parent = await findTeamById(input.transaction, { teamId: input.parentId });
  if (parent === undefined) return { kind: "unknown_parent" };
  if (input.teamId === undefined) return undefined;
  const ancestors = await listAncestorTeamIds(input.transaction, { teamId: parent.id });
  return ancestors.includes(input.teamId) ? { kind: "team_cycle" } : undefined;
}
