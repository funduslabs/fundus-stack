import { createResourceResult, type OperationResult } from "@fundusstack/server";
import { toServiceAccountResource } from "../mappers/toServiceAccountResource.ts";
import { updateServiceAccount } from "../services/updateServiceAccount.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { UpdateServiceAccountRequest } from "../interfaces/UpdateServiceAccountRequest.ts";

/**
 * `PATCH /organization/service-accounts/{id}`: changes, suspends or reactivates a service account.
 */
export async function updateServiceAccountHandler(
  context: RequestContext,
  input: UpdateServiceAccountRequest,
): Promise<OperationResult> {
  const serviceAccount = await updateServiceAccount(context, {
    serviceAccountId: input.path.id,
    document: input.body,
    ifMatch: input.headers["if-match"],
  });
  return createResourceResult({ status: 200, resource: toServiceAccountResource(context, serviceAccount) });
}
