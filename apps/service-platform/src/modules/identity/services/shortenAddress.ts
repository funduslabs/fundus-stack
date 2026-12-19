import { isIPv4, isIPv6 } from "node:net";

/**
 * Shortens a client address before it is stored with a session: IPv4 to
 * its /24, IPv6 to its /48. Anything else is not stored.
 *
 * @param address - The client's IP address as text.
 * @returns The network in CIDR notation, or `null` for no IP address.
 */
export function shortenAddress(address: string): string | null {
  if (isIPv4(address)) return `${address.split(".").slice(0, 3).join(".")}.0/24`;
  if (!isIPv6(address)) return null;
  const [head = "", tail = ""] = address.split("::");
  const headGroups = head === "" ? [] : head.split(":");
  const tailGroups = tail === "" ? [] : tail.split(":");
  const missing = address.includes("::") ? 8 - headGroups.length - tailGroups.length : 0;
  const groups = [...headGroups, ...Array.from({ length: missing }, () => "0"), ...tailGroups];
  return `${groups.slice(0, 3).join(":")}::/48`;
}
