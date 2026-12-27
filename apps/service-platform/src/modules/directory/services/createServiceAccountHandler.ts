import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createResourceResult,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import { toServiceAccountResource } from "./toServiceAccountResource.ts";
import { createServiceAccount } from "./createServiceAccount.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ICreateServiceAccountRequest } from "../interfaces/ICreateServiceAccountRequest.ts";

/**
 * `POST /organization/service-accounts`: creates a service account.
 *
 * @param context - The request, with the caller and its tenant.
 * @param input - The document of the new service account.
 * @returns The `201` answer with the service account, or why it was not created.
 */
export async function createServiceAccountHandler(
  context: IRequestContext,
  input: ICreateServiceAccountRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const serviceAccount = await createServiceAccount(context, { document: input.body });
  if (!serviceAccount.isOk) return serviceAccount;
  return ok(
    createResourceResult({ status: 201, resource: toServiceAccountResource(context, serviceAccount.value) }),
  );
}
