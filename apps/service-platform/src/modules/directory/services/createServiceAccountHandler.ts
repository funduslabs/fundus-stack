import { type IResult, ok } from "@fundusstack/core";
import { createResourceResult, type OperationResult, type RequestError } from "@fundusstack/server";
import { toServiceAccountResource } from "./toServiceAccountResource.ts";
import { createServiceAccount } from "./createServiceAccount.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { CreateServiceAccountRequest } from "../interfaces/CreateServiceAccountRequest.ts";

/**
 * `POST /organization/service-accounts`: creates a service account.
 */
export async function createServiceAccountHandler(
  context: RequestContext,
  input: CreateServiceAccountRequest,
): Promise<IResult<OperationResult, RequestError>> {
  const serviceAccount = await createServiceAccount(context, { document: input.body });
  if (!serviceAccount.isOk) return serviceAccount;
  return ok(
    createResourceResult({ status: 201, resource: toServiceAccountResource(context, serviceAccount.value) }),
  );
}
