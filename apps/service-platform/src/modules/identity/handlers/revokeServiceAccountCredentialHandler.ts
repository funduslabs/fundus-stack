import type { OperationResult } from "@fundusstack/server";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { RevokeServiceAccountCredentialRequest } from "../interfaces/RevokeServiceAccountCredentialRequest.ts";
import { revokeServiceAccountCredential } from "../services/revokeServiceAccountCredential.ts";

/**
 * `DELETE /organization/service-accounts/{id}/credentials/{credentialId}`:
 * revokes a client secret or public key at once.
 */
export async function revokeServiceAccountCredentialHandler(
  context: RequestContext,
  input: RevokeServiceAccountCredentialRequest,
): Promise<OperationResult> {
  await revokeServiceAccountCredential(context, {
    serviceAccountId: input.path.id,
    credentialId: input.path.credentialId,
    ifMatch: input.headers["if-match"],
  });
  return { status: 204 };
}
