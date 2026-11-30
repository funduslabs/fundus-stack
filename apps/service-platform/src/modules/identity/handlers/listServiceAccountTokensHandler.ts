import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { tokenListResult } from "../mappers/tokenListResult.ts";
import { listTokens } from "../services/listTokens.ts";

/**
 * `GET /organization/service-accounts/{id}/tokens`: a page of the service account's API tokens.
 */
export const listServiceAccountTokensHandler: OperationHandler<"listServiceAccountTokens"> = async (
  context,
  input,
) => {
  const page = await listTokens(context, {
    holder: { type: "service_account", id: input.path.id },
    query: input.query,
  });
  return tokenListResult(context, { page, query: input.query });
};
