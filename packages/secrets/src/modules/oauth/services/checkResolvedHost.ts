import { lookup } from "node:dns/promises";
import { isIP } from "node:net";
import { attempt, err, type IError, type IResult, ok } from "@fundusstack/core";
import { useInternalAddresses } from "../clients/useInternalAddresses.ts";
import type { OAuthContext } from "../interfaces/OAuthContext.ts";
import { safeUrlOf } from "./safeUrlOf.ts";

/**
 * Refuses a host name that resolves to an internal address (loopback only
 * with `allowLoopback`), right before the request. The request resolves
 * the name again, so a DNS server that answers differently the second
 * time is not caught; the product's egress policy is the last line.
 */
export async function checkResolvedHost(
  context: OAuthContext,
  url: URL,
): Promise<IResult<void, IError<"oauth_target_unavailable" | "oauth_url_forbidden">>> {
  const host = url.hostname.replace(/^\[|\]$/g, "");
  if (isIP(host) !== 0) return ok(undefined);
  const resolved = await attempt(() => lookup(host, { all: true }));
  if (!resolved.isOk) {
    return err({
      code: "oauth_target_unavailable",
      detail: "The target's host name could not be resolved.",
      cause: { url: safeUrlOf(url.href), error: resolved.error },
    });
  }
  const refused = resolved.value.some(({ address, family }) => {
    const type = family === 6 ? "ipv6" : "ipv4";
    if (context.allowLoopback && useInternalAddresses().loopback.check(address, type)) return false;
    return useInternalAddresses().internal.check(address, type);
  });
  if (!refused) return ok(undefined);
  return err({
    code: "oauth_url_forbidden",
    detail: "The target's host name resolves to an internal address.",
    cause: { url: safeUrlOf(url.href) },
  });
}
