import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IOperationResult, IRequestError } from "@fundusstack/server-sdk/http";
import { changeHolderAssignments } from "./changeHolderAssignments.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IDeleteServiceAccountPermissionsRequest } from "../interfaces/IDeleteServiceAccountPermissionsRequest.ts";

/**
 * `DELETE /organization/service-accounts/{id}/relationships/permissions`: takes permissions from a service account.
 *
 * @param context - The request, with the caller and its tenant.
 * @param input - The id of the service account, the permissions to take and the caller's access.
 * @returns The `204` answer, or why the permissions were not taken.
 */
export async function deleteServiceAccountPermissionsHandler(
  context: IRequestContext,
  input: IDeleteServiceAccountPermissionsRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const done = await changeHolderAssignments(context, {
    access: input.access,
    holder: { type: "service_account", id: input.path.id },
    kind: "permission",
    operation: "take",
    entries: input.body.data,
  });
  return done.isOk ? ok({ status: 204 }) : done;
}
