import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createResourceResult,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import { toTeamResource } from "./toTeamResource.ts";
import { createTeam } from "./createTeam.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ICreateTeamRequest } from "../interfaces/ICreateTeamRequest.ts";

/**
 * `POST /organization/teams`: creates a team or subteam.
 *
 * @param context - The request, with the caller and its tenant.
 * @param input - The document of the new team, with its parent for a subteam.
 * @returns The `201` answer with the team, or why it was not created.
 */
export async function createTeamHandler(
  context: IRequestContext,
  input: ICreateTeamRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const team = await createTeam(context, { document: input.body });
  if (!team.isOk) return team;
  return ok(createResourceResult({ status: 201, resource: toTeamResource(context, team.value) }));
}
