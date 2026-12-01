import type { OperationResult } from "@fundusstack/server";
import { tokenListResult } from "../mappers/tokenListResult.ts";
import { listTokens } from "../services/listTokens.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { ListUserTokensRequest } from "../interfaces/ListUserTokensRequest.ts";

/**
 * `GET /organization/users/{id}/tokens`: a page of the user's personal access tokens.
 */
export async function listUserTokensHandler(
  context: RequestContext,
  input: ListUserTokensRequest,
): Promise<OperationResult> {
  const page = await listTokens(context, { holder: { type: "user", id: input.path.id }, query: input.query });
  return tokenListResult(context, { page, query: input.query });
}
