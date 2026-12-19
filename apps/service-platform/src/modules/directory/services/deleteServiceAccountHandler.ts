import { type IResult, ok } from "@fundusstack/core";
import type { IOperationResult, IRequestError } from "@fundusstack/server";
import { deleteServiceAccount } from "./deleteServiceAccount.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IDeleteServiceAccountRequest } from "../interfaces/IDeleteServiceAccountRequest.ts";

/**
 * `DELETE /organization/service-accounts/{id}`: deletes a service account; its tokens stop working.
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
