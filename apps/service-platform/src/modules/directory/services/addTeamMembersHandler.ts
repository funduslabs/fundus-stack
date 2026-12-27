import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IOperationResult, IRequestError } from "@fundusstack/server-sdk/http";
import { addTeamMembers } from "./addTeamMembers.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IAddTeamMembersRequest } from "../interfaces/IAddTeamMembersRequest.ts";

/**
 * `POST /organization/teams/{id}/relationships/members`: adds members.
 *
 * @param context - The request, with the caller and its tenant.
 * @param input - The id of the team, the users and service accounts to add and the caller's access.
 * @returns The `204` answer, or why the members were not added.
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
