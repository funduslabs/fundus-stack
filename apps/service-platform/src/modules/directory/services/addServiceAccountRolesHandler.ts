import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IOperationResult, IRequestError } from "@fundusstack/server-sdk/http";
import { changeHolderAssignments } from "./changeHolderAssignments.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IAddServiceAccountRolesRequest } from "../interfaces/IAddServiceAccountRolesRequest.ts";

/**
 * `POST /organization/service-accounts/{id}/relationships/roles`: gives roles to a service account, additively.
 *
 * @param context - The request, with the caller and its tenant.
 * @param input - The id of the service account, the roles to give and the caller's access.
 * @returns The `204` answer, or why the roles were not given.
 */
export async function addServiceAccountRolesHandler(
  context: IRequestContext,
  input: IAddServiceAccountRolesRequest,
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
