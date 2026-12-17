import { createResourceResult, parseFieldsets, type OperationResult } from "@fundusstack/server";
import { toCredentialResource } from "../mappers/toCredentialResource.ts";
import { readServiceAccountCredential } from "../services/readServiceAccountCredential.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { GetServiceAccountCredentialRequest } from "../interfaces/GetServiceAccountCredentialRequest.ts";

/**
 * `GET /organization/service-accounts/{id}/credentials/{credentialId}`: one client secret or public key of a service account, never its secret, with its `ETag`.
 */
export async function getServiceAccountCredentialHandler(
  context: RequestContext,
  input: GetServiceAccountCredentialRequest,
): Promise<OperationResult> {
  const found = await readServiceAccountCredential(context, {
    serviceAccountId: input.path.id,
    credentialId: input.path.credentialId,
  });
  return createResourceResult({
    status: 200,
    resource: toCredentialResource(context, found),
    fieldsets: parseFieldsets(input.query),
  });
}
