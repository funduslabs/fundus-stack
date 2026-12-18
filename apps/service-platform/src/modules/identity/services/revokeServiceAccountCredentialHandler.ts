import { type IResult, ok } from "@fundusstack/core";
import type { OperationResult, RequestError } from "@fundusstack/server";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { RevokeServiceAccountCredentialRequest } from "../interfaces/RevokeServiceAccountCredentialRequest.ts";
import { revokeServiceAccountCredential } from "./revokeServiceAccountCredential.ts";

/**
 * `DELETE /organization/service-accounts/{id}/credentials/{credentialId}`:
 * revokes a client secret or public key at once.
 *
 * @param context - The context of the request.
 * @param input - The validated request.
 * @returns The answer, or why the credential was not revoked.
 */
export async function revokeServiceAccountCredentialHandler(
  context: RequestContext,
  input: RevokeServiceAccountCredentialRequest,
): Promise<IResult<OperationResult, RequestError>> {
  const revoked = await revokeServiceAccountCredential(context, {
    serviceAccountId: input.path.id,
    credentialId: input.path.credentialId,
    ifMatch: input.headers["if-match"],
  });
  if (!revoked.isOk) return revoked;
  return ok({ status: 204 });
}
