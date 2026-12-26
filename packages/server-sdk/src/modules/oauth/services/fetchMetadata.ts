import { err, type IError, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { checkOAuthUrl } from "./checkOAuthUrl.ts";
import type { IOAuthContext } from "../interfaces/IOAuthContext.ts";
import { safeUrlOf } from "./safeUrlOf.ts";
import { sendOAuthRequest } from "./sendOAuthRequest.ts";

/**
 * The JSON body of the first well-known URL that answers `200`. A `4xx`
 * moves on to the next URL; a `5xx` is `oauth_target_unavailable`; none
 * answering is `oauth_discovery_failed`.
 *
 * @param context - The client's configuration with the URL policy and the way out.
 * @param urls - The well-known URLs to try, in order.
 * @param signal - Cancels the requests; `undefined` for no cancellation.
 * @returns The parsed JSON body, or `oauth_target_unavailable` or `oauth_discovery_failed`.
 */
export async function fetchMetadata(
  context: IOAuthContext,
  urls: readonly string[],
  signal: AbortSignal | undefined,
): Promise<IResult<unknown, IError>> {
  for (const text of urls) {
    const url = checkOAuthUrl(context, text, "metadata URL");
    if (!url.isOk) return url;
    const response = await sendOAuthRequest(context, { url: url.value, method: "GET", signal });
    if (!response.isOk) return response;
    if (response.value.status === 200 && response.value.body !== undefined) return ok(response.value.body);
    if (response.value.status >= 500) {
      return err({
        code: "oauth_target_unavailable",
        detail: "The target's metadata could not be read.",
        cause: { url: safeUrlOf(text), targetStatus: response.value.status },
      });
    }
  }
  return err({
    code: "oauth_discovery_failed",
    detail: "The target publishes no OAuth metadata.",
    cause: { urls: urls.map(safeUrlOf) },
  });
}
