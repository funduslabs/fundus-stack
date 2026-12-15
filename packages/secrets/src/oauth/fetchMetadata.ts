import { FundusError } from "@fundusstack/core";
import { checkOAuthUrl } from "./checkOAuthUrl.ts";
import type { OAuthContext } from "./interfaces/OAuthContext.ts";
import { safeUrlOf } from "./safeUrlOf.ts";
import { sendOAuthRequest } from "./sendOAuthRequest.ts";

/**
 * The JSON body of the first well-known URL that answers `200`. A `4xx`
 * moves on to the next URL; a `5xx` is `oauth_target_unavailable`; none
 * answering is `oauth_discovery_failed`.
 */
export async function fetchMetadata(
  context: OAuthContext,
  urls: readonly string[],
  signal: AbortSignal | undefined,
): Promise<unknown> {
  for (const text of urls) {
    const url = checkOAuthUrl(context, text, "metadata URL");
    const response = await sendOAuthRequest(context, { url, method: "GET", signal });
    if (response.status === 200 && response.body !== undefined) return response.body;
    if (response.status >= 500) {
      throw new FundusError("oauth_target_unavailable", "The target's metadata could not be read.", {
        status: 503,
        details: { url: safeUrlOf(text), targetStatus: response.status },
      });
    }
  }
  throw new FundusError("oauth_discovery_failed", "The target publishes no OAuth metadata.", {
    status: 502,
    details: { urls: urls.map(safeUrlOf) },
  });
}
