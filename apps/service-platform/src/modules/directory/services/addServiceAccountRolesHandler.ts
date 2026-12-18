import { type IResult, ok } from "@fundusstack/core";
import type { IOperationResult, IRequestError } from "@fundusstack/server";
import { changeHolderAssignments } from "./changeHolderAssignments.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { AddServiceAccountRolesRequest } from "../interfaces/AddServiceAccountRolesRequest.ts";

/**
 * `POST /organization/service-accounts/{id}/relationships/roles`: gives roles to a service account, additively.
 */
export async function addServiceAccountRolesHandler(
  context: RequestContext,
  input: AddServiceAccountRolesRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const done = await changeHolderAssignments(context, {
    access: input.access,
    holder: { type: "service_account", id: input.path.id },
    kind: "role",
    operation: "give",
    entries: input.body.data,
  });
  return done.isOk ? ok({ status: 204 }) : done;
}
