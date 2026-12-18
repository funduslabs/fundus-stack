import { type IResult, ok } from "@fundusstack/core";
import type { OperationResult, RequestError } from "@fundusstack/server";
import { removeTeamMembers } from "./removeTeamMembers.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { RemoveTeamMembersRequest } from "../interfaces/RemoveTeamMembersRequest.ts";

/**
 * `DELETE /organization/teams/{id}/relationships/members`: removes members.
 */
export async function removeTeamMembersHandler(
  context: RequestContext,
  input: RemoveTeamMembersRequest,
): Promise<IResult<OperationResult, RequestError>> {
  const done = await removeTeamMembers(context, { teamId: input.path.id, document: input.body });
  return done.isOk ? ok({ status: 204 }) : done;
}
