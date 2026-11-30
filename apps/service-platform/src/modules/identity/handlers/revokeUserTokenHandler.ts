import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { revokeToken } from "../services/revokeToken.ts";

/**
 * `DELETE /organization/users/{id}/tokens/{tokenId}`: revokes a personal access token at once.
 */
export const revokeUserTokenHandler: OperationHandler<"revokeUserToken"> = async (context, input) => {
  await revokeToken(context, { holder: { type: "user", id: input.path.id }, tokenId: input.path.tokenId });
  return { status: 204 };
};
