import { err, type IError, type IResult } from "@fundusstack/core";
import type { OAuthContext } from "../interfaces/OAuthContext.ts";
import type { OAuthWayOut } from "../interfaces/OAuthWayOut.ts";
import { safeUrlOf } from "./safeUrlOf.ts";

/**
 * Sends one request to a target through the way out of the gateway, which
 * checks the address it connects to.
 *
 * @param context - The client's configuration.
 * @param url - The URL of the target.
 * @param init - The request; redirects are refused either way.
 * @returns The answer, `oauth_url_forbidden` when the gateway refuses the
 *   address, or why there is no answer.
 */
export async function fetchFromTarget(
  context: OAuthContext,
  url: URL,
  init: Parameters<OAuthWayOut>[1],
): Promise<IResult<Response, IError>> {
  const answer = await context.wayOut(url, init);
  if (answer.isOk || answer.error.code !== "outbound_address_forbidden") return answer;
  return err({
    code: "oauth_url_forbidden",
    detail: "The target must not be reached.",
    cause: { url: safeUrlOf(url.href) },
  });
}
