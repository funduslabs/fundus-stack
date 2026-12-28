import type { IResult } from "@fundusstack/platform-sdk/core";
import { checkDocumentId, type IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { applyQueuedRelationships } from "../../../repositories/applyQueuedRelationships.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { IMoveTeamMembersArgs } from "../interfaces/IMoveTeamMembersArgs.ts";
import type { ITeam } from "../interfaces/ITeam.ts";
import { applyTeamMembersMove } from "./applyTeamMembersMove.ts";

/**
 * Moves direct members of a team to another, all or none: `platform.team.member_removed` for the one and
 * `platform.team.member_added` for the other, unless a member is in the new team already. Needs
 * `platform.manage_teams` (`403`) and everything the new team confers (`403` `permission_not_held`). An
 * unknown target and an entry that is no direct member are `422`. A refusal rolls the transaction back.
 *
 * @param context - The context of the request.
 * @param input - The team, the document and the writes of access.
 * @returns The team the members left, or why they were not moved.
 */
export async function moveTeamMembers(
  context: IRequestContext,
  input: IMoveTeamMembersArgs,
): Promise<IResult<ITeam, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const document = checkDocumentId({ documentId: input.document.data.id, resourceId: input.teamId });
  if (!document.isOk) return document;
  const tenantId = tenant.value.id;
  const team = await runTenantTransaction(context, {
    tenantId,
    work: (transaction) => applyTeamMembersMove(context, { ...input, transaction }),
  });
  if (team.isOk) await applyQueuedRelationships(context, { tenantId });
  return team;
}
