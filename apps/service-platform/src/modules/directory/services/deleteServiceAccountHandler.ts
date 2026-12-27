import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IOperationResult, IRequestError } from "@fundusstack/server-sdk/http";
import { deleteServiceAccount } from "./deleteServiceAccount.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IDeleteServiceAccountRequest } from "../interfaces/IDeleteServiceAccountRequest.ts";

/**
 * `DELETE /organization/service-accounts/{id}`: deletes a service account; its tokens stop working.
 *
 * @param context - The request, with the caller and its tenant.
 * @param input - The id of the service account, its expected version (`If-Match`) and the caller's access.
 * @returns The `204` answer, or why the service account was not deleted.
 */
export async function deleteServiceAccountHandler(
  context: IRequestContext,
  input: IDeleteServiceAccountRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const done = await deleteServiceAccount(context, {
    access: input.access,
    serviceAccountId: input.path.id,
    ifMatch: input.headers["if-match"],
  });
  return done.isOk ? ok({ status: 204 }) : done;
}
