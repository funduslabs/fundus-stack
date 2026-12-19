import { type IResult, ok } from "@fundusstack/core";
import { createResourceResult, type IOperationResult, type IRequestError } from "@fundusstack/server";
import { toServiceAccountResource } from "./toServiceAccountResource.ts";
import { updateServiceAccount } from "./updateServiceAccount.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IUpdateServiceAccountRequest } from "../interfaces/IUpdateServiceAccountRequest.ts";

/**
 * `PATCH /organization/service-accounts/{id}`: changes, suspends or reactivates a service account.
 */
export async function updateServiceAccountHandler(
  context: IRequestContext,
  input: IUpdateServiceAccountRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const serviceAccount = await updateServiceAccount(context, {
    serviceAccountId: input.path.id,
    document: input.body,
    ifMatch: input.headers["if-match"],
  });
  if (!serviceAccount.isOk) return serviceAccount;
  return ok(
    createResourceResult({ status: 200, resource: toServiceAccountResource(context, serviceAccount.value) }),
  );
}
