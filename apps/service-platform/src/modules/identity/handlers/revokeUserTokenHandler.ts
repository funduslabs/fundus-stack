import type { OperationResult } from "@fundusstack/server";
import { revokeToken } from "../services/revokeToken.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { RevokeUserTokenRequest } from "../interfaces/RevokeUserTokenRequest.ts";

/**
 * `DELETE /organization/users/{id}/tokens/{tokenId}`: revokes a personal access token at once.
 */
export async function revokeUserTokenHandler(
  context: RequestContext,
  input: RevokeUserTokenRequest,
): Promise<OperationResult> {
  await revokeToken(context, { holder: { type: "user", id: input.path.id }, tokenId: input.path.tokenId });
  return { status: 204 };
}
