import { type IResult, ok } from "@fundusstack/core";
import type { IOperationResult, IRequestError } from "@fundusstack/server";
import { addTeamMembers } from "./addTeamMembers.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IAddTeamMembersRequest } from "../interfaces/IAddTeamMembersRequest.ts";

/**
 * `POST /organization/teams/{id}/relationships/members`: adds members.
 */
export async function addTeamMembersHandler(
  context: IRequestContext,
  input: IAddTeamMembersRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const done = await addTeamMembers(context, {
    access: input.access,
    teamId: input.path.id,
    document: input.body,
  });
  return done.isOk ? ok({ status: 204 }) : done;
}
