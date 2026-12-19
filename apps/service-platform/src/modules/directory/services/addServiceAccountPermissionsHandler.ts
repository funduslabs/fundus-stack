import { type IResult, ok } from "@fundusstack/core";
import type { IOperationResult, IRequestError } from "@fundusstack/server";
import { changeHolderAssignments } from "./changeHolderAssignments.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IAddServiceAccountPermissionsRequest } from "../interfaces/IAddServiceAccountPermissionsRequest.ts";

/**
 * `POST /organization/service-accounts/{id}/relationships/permissions`: gives permissions to a service account, additively.
 */
export async function addServiceAccountPermissionsHandler(
  context: IRequestContext,
  input: IAddServiceAccountPermissionsRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const done = await changeHolderAssignments(context, {
    access: input.access,
    holder: { type: "service_account", id: input.path.id },
    kind: "permission",
    operation: "give",
    entries: input.body.data,
  });
  return done.isOk ? ok({ status: 204 }) : done;
}
