import type { OperationResult } from "@fundusstack/server";
import { removeTeamMembers } from "../services/removeTeamMembers.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { RemoveTeamMembersRequest } from "../interfaces/RemoveTeamMembersRequest.ts";

/**
 * `DELETE /organization/teams/{id}/relationships/members`: removes members.
 */
export async function removeTeamMembersHandler(
  context: RequestContext,
  input: RemoveTeamMembersRequest,
): Promise<OperationResult> {
  await removeTeamMembers(context, { teamId: input.path.id, document: input.body });
  return { status: 204 };
}
