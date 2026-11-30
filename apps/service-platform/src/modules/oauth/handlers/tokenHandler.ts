import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { issueTokens } from "../services/issueTokens.ts";

/**
 * `POST /auth/oauth/token`: exchanges a code, refreshes tokens, or issues
 * a product credential.
 */
export const tokenHandler: OperationHandler<"token"> = async (context, input) => ({
  status: 200,
  document: await issueTokens(context, input.body),
  headers: { "cache-control": "no-store" },
});
