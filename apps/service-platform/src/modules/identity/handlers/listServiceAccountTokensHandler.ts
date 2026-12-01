import type { OperationResult } from "@fundusstack/server";
import { tokenListResult } from "../mappers/tokenListResult.ts";
import { listTokens } from "../services/listTokens.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { ListServiceAccountTokensRequest } from "../interfaces/ListServiceAccountTokensRequest.ts";

/**
 * `GET /organization/service-accounts/{id}/tokens`: a page of the service account's API tokens.
 */
export async function listServiceAccountTokensHandler(
  context: RequestContext,
  input: ListServiceAccountTokensRequest,
): Promise<OperationResult> {
  const page = await listTokens(context, {
    holder: { type: "service_account", id: input.path.id },
    query: input.query,
  });
  return tokenListResult(context, { page, query: input.query });
}
