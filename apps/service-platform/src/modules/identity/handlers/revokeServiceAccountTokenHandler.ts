import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { revokeToken } from "../services/revokeToken.ts";

/**
 * `DELETE /organization/service-accounts/{id}/tokens/{tokenId}`: revokes an API token at once.
 */
export const revokeServiceAccountTokenHandler: OperationHandler<"revokeServiceAccountToken"> = async (
  context,
  input,
) => {
  await revokeToken(context, {
    holder: { type: "service_account", id: input.path.id },
    tokenId: input.path.tokenId,
  });
  return { status: 204 };
};
