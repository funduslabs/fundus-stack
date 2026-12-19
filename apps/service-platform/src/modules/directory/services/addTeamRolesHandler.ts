import { type IResult, ok } from "@fundusstack/core";
import type { IOperationResult, IRequestError } from "@fundusstack/server";
import { changeHolderAssignments } from "./changeHolderAssignments.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IAddTeamRolesRequest } from "../interfaces/IAddTeamRolesRequest.ts";

/**
 * `POST /organization/teams/{id}/relationships/roles`: gives roles to a team, additively.
 */
export async function addTeamRolesHandler(
  context: IRequestContext,
  input: IAddTeamRolesRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const done = await changeHolderAssignments(context, {
    access: input.access,
    holder: { type: "team", id: input.path.id },
    kind: "role",
    operation: "give",
    entries: input.body.data,
  });
  return done.isOk ? ok({ status: 204 }) : done;
}
