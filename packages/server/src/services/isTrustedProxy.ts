import { BlockList, isIP } from "node:net";

/**
 * Whether an address is one of the trusted proxies: an entry is an address
 * (`10.0.0.1`) or a network in CIDR notation (`10.0.0.0/8`), as the Helm
 * chart passes the cluster's networks. An entry that is neither matches
 * nothing.
 *
 * @param address - The address of the socket peer.
 * @param trustedProxies - The configured addresses and CIDR networks.
 * @returns `true` when the address equals an entry or lies in one.
 */
export function isTrustedProxy(address: string, trustedProxies: readonly string[]): boolean {
  const family = familyOf(address);
  if (family === undefined) return false;
  const trusted = new BlockList();
  for (const entry of trustedProxies) {
    const [network = "", prefix] = entry.split("/", 2);
    const entryFamily = familyOf(network);
    if (entryFamily === undefined) continue;
    if (prefix === undefined) trusted.addAddress(network, entryFamily);
    else if (/^\d{1,3}$/u.test(prefix)) trusted.addSubnet(network, Number(prefix), entryFamily);
  }
  return trusted.check(address, family);
}

/** The family of an address for `BlockList`; `undefined` when it is none. */
function familyOf(address: string): "ipv4" | "ipv6" | undefined {
  const version = isIP(address);
  if (version === 0) return undefined;
  return version === 4 ? "ipv4" : "ipv6";
}
