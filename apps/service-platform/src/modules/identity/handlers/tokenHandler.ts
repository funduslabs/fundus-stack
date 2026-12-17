import type { OperationResult } from "@fundusstack/server";
import { issueTokens } from "../services/issueTokens.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { TokenRequest } from "../interfaces/TokenRequest.ts";

/**
 * `POST /auth/oauth/token`: exchanges a code, refreshes tokens, or issues
 * the JWT of a service.
 */
export async function tokenHandler(context: RequestContext, input: TokenRequest): Promise<OperationResult> {
  return {
    status: 200,
    document: await issueTokens(context, input.body, input.peerName),
    headers: { "cache-control": "no-store" },
  };
}
