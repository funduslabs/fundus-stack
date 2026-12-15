import { lookup } from "node:dns/promises";
import { isIP } from "node:net";
import { FundusError } from "@fundusstack/core";
import { internalAddresses } from "./internalAddresses.ts";
import type { OAuthContext } from "./interfaces/OAuthContext.ts";
import { safeUrlOf } from "./safeUrlOf.ts";

/**
 * Refuses a host name that resolves to an internal address (loopback only
 * with `allowLoopback`), right before the request. The request resolves
 * the name again, so a DNS server that answers differently the second
 * time is not caught; the product's egress policy is the last line.
 */
export async function checkResolvedHost(context: OAuthContext, url: URL): Promise<void> {
  const host = url.hostname.replace(/^\[|\]$/g, "");
  if (isIP(host) !== 0) return;
  let addresses: { address: string; family: number }[];
  try {
    addresses = await lookup(host, { all: true });
  } catch {
    throw new FundusError("oauth_target_unavailable", "The target's host name could not be resolved.", {
      status: 503,
      details: { url: safeUrlOf(url.href) },
    });
  }
  const refused = addresses.some(({ address, family }) => {
    const type = family === 6 ? "ipv6" : "ipv4";
    if (context.allowLoopback && internalAddresses.loopback.check(address, type)) return false;
    return internalAddresses.internal.check(address, type);
  });
  if (refused) {
    throw new FundusError("oauth_url_forbidden", "The target's host name resolves to an internal address.", {
      status: 400,
      details: { url: safeUrlOf(url.href) },
    });
  }
}
