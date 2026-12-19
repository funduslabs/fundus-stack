import { type IResult, ok } from "@fundusstack/core";
import type { IOperationResult, IRequestError } from "@fundusstack/server";
import { removeTeamMembers } from "./removeTeamMembers.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IDeleteTeamMembersRequest } from "../interfaces/IDeleteTeamMembersRequest.ts";

/**
 * `DELETE /organization/teams/{id}/relationships/members`: removes members.
 */
export async function deleteTeamMembersHandler(
  context: IRequestContext,
  input: IDeleteTeamMembersRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const done = await removeTeamMembers(context, { teamId: input.path.id, document: input.body });
  return done.isOk ? ok({ status: 204 }) : done;
}
