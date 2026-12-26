import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IOperationResult, IRequestError } from "@fundusstack/server-sdk/http";
import { changeHolderAssignments } from "./changeHolderAssignments.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IAddTeamPermissionsRequest } from "../interfaces/IAddTeamPermissionsRequest.ts";

/**
 * `POST /organization/teams/{id}/relationships/permissions`: gives permissions to a team, additively.
 *
 * @param context - The request, with the caller and its tenant.
 * @param input - The id of the team, the permissions to give and the caller's access.
 * @returns The `204` answer, or why the permissions were not given.
 */
export async function addTeamPermissionsHandler(
  context: IRequestContext,
  input: IAddTeamPermissionsRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const done = await changeHolderAssignments(context, {
    access: input.access,
    holder: { type: "team", id: input.path.id },
    kind: "permission",
    operation: "give",
    entries: input.body.data,
  });
  return done.isOk ? ok({ status: 204 }) : done;
}
