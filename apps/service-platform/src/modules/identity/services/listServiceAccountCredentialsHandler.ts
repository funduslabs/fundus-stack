import type { OperationResult } from "@fundusstack/server";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { ListServiceAccountCredentialsRequest } from "../interfaces/ListServiceAccountCredentialsRequest.ts";
import { credentialListResult } from "./credentialListResult.ts";
import { listServiceAccountCredentials } from "./listServiceAccountCredentials.ts";

/**
 * `GET /organization/service-accounts/{id}/credentials`: a page of the
 * service account's client secrets and public keys.
 */
export async function listServiceAccountCredentialsHandler(
  context: RequestContext,
  input: ListServiceAccountCredentialsRequest,
): Promise<OperationResult> {
  const page = await listServiceAccountCredentials(context, {
    serviceAccountId: input.path.id,
    query: input.query,
  });
  return credentialListResult(context, { page, query: input.query });
}
