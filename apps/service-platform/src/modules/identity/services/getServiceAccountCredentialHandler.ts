import { type IResult, ok } from "@fundusstack/core";
import {
  createResourceResult,
  parseFieldsets,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server";
import { toCredentialResource } from "./toCredentialResource.ts";
import { readServiceAccountCredential } from "./readServiceAccountCredential.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { GetServiceAccountCredentialRequest } from "../interfaces/GetServiceAccountCredentialRequest.ts";

/**
 * `GET /organization/service-accounts/{serviceAccountId}/service-account-credentials/{id}`: one client secret or public key of a service account, never its secret, with its `ETag`.
 *
 * @param context - The context of the request.
 * @param input - The validated request.
 * @returns The answer, or why the credential cannot be read.
 */
export async function getServiceAccountCredentialHandler(
  context: RequestContext,
  input: GetServiceAccountCredentialRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const found = await readServiceAccountCredential(context, {
    serviceAccountId: input.path.serviceAccountId,
    credentialId: input.path.id,
  });
  if (!found.isOk) return found;
  return ok(
    createResourceResult({
      status: 200,
      resource: toCredentialResource(context, found.value),
      fieldsets: parseFieldsets(input.query),
    }),
  );
}
