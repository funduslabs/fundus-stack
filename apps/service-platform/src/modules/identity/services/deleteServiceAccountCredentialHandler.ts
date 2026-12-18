import { type IResult, ok } from "@fundusstack/core";
import type { IOperationResult, IRequestError } from "@fundusstack/server";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { DeleteServiceAccountCredentialRequest } from "../interfaces/DeleteServiceAccountCredentialRequest.ts";
import { deleteServiceAccountCredential } from "./deleteServiceAccountCredential.ts";

/**
 * `DELETE /organization/service-accounts/{serviceAccountId}/service-account-credentials/{id}`:
 * revokes a client secret or public key at once.
 *
 * @param context - The context of the request.
 * @param input - The validated request.
 * @returns The answer, or why the credential was not revoked.
 */
export async function deleteServiceAccountCredentialHandler(
  context: RequestContext,
  input: DeleteServiceAccountCredentialRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const revoked = await deleteServiceAccountCredential(context, {
    serviceAccountId: input.path.serviceAccountId,
    credentialId: input.path.id,
    ifMatch: input.headers["if-match"],
  });
  if (!revoked.isOk) return revoked;
  return ok({ status: 204 });
}
