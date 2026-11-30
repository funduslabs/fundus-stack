import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { revokeOAuthToken } from "../services/revokeOAuthToken.ts";

/**
 * `POST /auth/oauth/revoke`: revokes an access or refresh token of the client.
 */
export const revokeTokenHandler: OperationHandler<"revokeToken"> = async (context, input) => {
  await revokeOAuthToken(context, { body: input.body });
  return { status: 200, headers: { "cache-control": "no-store" } };
};
