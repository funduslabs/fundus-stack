import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { tokenListResult } from "../mappers/tokenListResult.ts";
import { listTokens } from "../services/listTokens.ts";

/**
 * `GET /organization/users/{id}/tokens`: a page of the user's personal access tokens.
 */
export const listUserTokensHandler: OperationHandler<"listUserTokens"> = async (context, input) => {
  const page = await listTokens(context, { holder: { type: "user", id: input.path.id }, query: input.query });
  return tokenListResult(context, { page, query: input.query });
};
