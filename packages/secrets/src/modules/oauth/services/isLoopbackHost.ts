import { isIP } from "node:net";
import { useInternalAddresses } from "../clients/useInternalAddresses.ts";

/**
 * Whether a URL's hostname is the loopback interface: `localhost`, a
 * `.localhost` name, `127.0.0.0/8` or `::1`.
 */
export function isLoopbackHost(hostname: string): boolean {
  const host = hostname
    .replace(/^\[|\]$/g, "")
    .replace(/\.$/, "")
    .toLowerCase();
  if (host === "localhost" || host.endsWith(".localhost")) return true;
  const family = isIP(host);
  if (family === 0) return false;
  return useInternalAddresses().loopback.check(host, family === 4 ? "ipv4" : "ipv6");
}
