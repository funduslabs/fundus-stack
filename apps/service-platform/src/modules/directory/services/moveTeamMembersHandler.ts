import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createResourceResult,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IMoveTeamMembersRequest } from "../interfaces/IMoveTeamMembersRequest.ts";
import { moveTeamMembers } from "./moveTeamMembers.ts";
import { toTeamResource } from "./toTeamResource.ts";

/**
 * `POST /organization/teams/{id}/move-members`: moves members to another team.
 *
 * @param context - The request, with the caller and its tenant.
 * @param input - The id of the team, the new team and the members, and the caller's access.
 * @returns The `200` answer with the team the members left, or why they were not moved.
 */
export async function moveTeamMembersHandler(
  context: IRequestContext,
  input: IMoveTeamMembersRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const team = await moveTeamMembers(context, {
    access: input.access,
    teamId: input.path.id,
    document: input.body,
  });
  if (!team.isOk) return team;
  return ok(createResourceResult({ status: 200, resource: toTeamResource(context, team.value) }));
}
