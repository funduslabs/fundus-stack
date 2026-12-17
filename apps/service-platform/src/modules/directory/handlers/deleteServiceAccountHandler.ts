import type { OperationResult } from "@fundusstack/server";
import { deleteServiceAccount } from "../services/deleteServiceAccount.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { DeleteServiceAccountRequest } from "../interfaces/DeleteServiceAccountRequest.ts";

/**
 * `DELETE /organization/service-accounts/{id}`: deletes a service account; its tokens stop working.
 */
export async function deleteServiceAccountHandler(
  context: RequestContext,
  input: DeleteServiceAccountRequest,
): Promise<OperationResult> {
  await deleteServiceAccount(context, {
    access: input.access,
    serviceAccountId: input.path.id,
    ifMatch: input.headers["if-match"],
  });
  return { status: 204 };
}
