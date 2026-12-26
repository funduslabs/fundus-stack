import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IOperationResult, IRequestError } from "@fundusstack/server-sdk/http";
import { removeTeamMembers } from "./removeTeamMembers.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IDeleteTeamMembersRequest } from "../interfaces/IDeleteTeamMembersRequest.ts";

/**
 * `DELETE /organization/teams/{id}/relationships/members`: removes members.
 *
 * @param context - The request, with the caller and its tenant.
 * @param input - The id of the team and the users and service accounts to remove.
 * @returns The `204` answer, or why the members were not removed.
 */
export async function deleteTeamMembersHandler(
  context: IRequestContext,
  input: IDeleteTeamMembersRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const done = await removeTeamMembers(context, { teamId: input.path.id, document: input.body });
  return done.isOk ? ok({ status: 204 }) : done;
}
