import { type IResult, ok } from "@fundusstack/core";
import type { IOperationResult, IRequestError } from "@fundusstack/server";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { ListServiceAccountCredentialsRequest } from "../interfaces/ListServiceAccountCredentialsRequest.ts";
import { credentialListResult } from "./credentialListResult.ts";
import { listServiceAccountCredentials } from "./listServiceAccountCredentials.ts";

/**
 * `GET /organization/service-accounts/{serviceAccountId}/service-account-credentials`: a page of the
 * service account's client secrets and public keys.
 *
 * @param context - The context of the request.
 * @param input - The validated request.
 * @returns The answer, or why the page cannot be listed.
 */
export async function listServiceAccountCredentialsHandler(
  context: RequestContext,
  input: ListServiceAccountCredentialsRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const page = await listServiceAccountCredentials(context, {
    serviceAccountId: input.path.serviceAccountId,
    query: input.query,
  });
  if (!page.isOk) return page;
  return ok(credentialListResult(context, { page: page.value, query: input.query }));
}
