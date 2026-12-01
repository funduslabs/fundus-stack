import type { OperationResult } from "@fundusstack/server";
import { revokeToken } from "../services/revokeToken.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { RevokeServiceAccountTokenRequest } from "../interfaces/RevokeServiceAccountTokenRequest.ts";

/**
 * `DELETE /organization/service-accounts/{id}/tokens/{tokenId}`: revokes an API token at once.
 */
export async function revokeServiceAccountTokenHandler(
  context: RequestContext,
  input: RevokeServiceAccountTokenRequest,
): Promise<OperationResult> {
  await revokeToken(context, {
    holder: { type: "service_account", id: input.path.id },
    tokenId: input.path.tokenId,
  });
  return { status: 204 };
}
