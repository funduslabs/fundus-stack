import { isIP } from "node:net";
import { useInternalAddresses } from "../clients/useInternalAddresses.ts";

/**
 * Whether a URL's hostname is an IP literal of a network that is not the
 * public internet (private, loopback, link-local, shared, unspecified,
 * unique local), or a `localhost` name. Names that resolve to such an
 * address are not detected; that needs the product's egress policy.
 */
export function isInternalHost(hostname: string): boolean {
  const host = hostname
    .replace(/^\[|\]$/g, "")
    .replace(/\.$/, "")
    .toLowerCase();
  if (host === "localhost" || host.endsWith(".localhost")) return true;
  const family = isIP(host);
  if (family === 0) return false;
  return useInternalAddresses().internal.check(host, family === 4 ? "ipv4" : "ipv6");
}
