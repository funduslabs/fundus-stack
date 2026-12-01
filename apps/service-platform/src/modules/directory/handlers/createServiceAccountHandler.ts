import { createResourceResult, type OperationResult } from "@fundusstack/server";
import { toServiceAccountResource } from "../mappers/toServiceAccountResource.ts";
import { createServiceAccount } from "../services/createServiceAccount.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { CreateServiceAccountRequest } from "../interfaces/CreateServiceAccountRequest.ts";

/**
 * `POST /organization/service-accounts`: creates a service account.
 */
export async function createServiceAccountHandler(
  context: RequestContext,
  input: CreateServiceAccountRequest,
): Promise<OperationResult> {
  const serviceAccount = await createServiceAccount(context, { document: input.body });
  return createResourceResult({ status: 201, resource: toServiceAccountResource(context, serviceAccount) });
}
