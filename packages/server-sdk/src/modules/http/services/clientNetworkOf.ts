import { isIPv6 } from "node:net";
import { embeddedIpv4Of } from "./embeddedIpv4Of.ts";
import { hextetsOf } from "./hextetsOf.ts";

/** How many of the 8 hextets of an IPv6 address name its /64 network. */
const NETWORK_HEXTETS = 4;

/**
 * What a limit per client address counts by: an IPv4 address itself, and of
 * an IPv6 address its /64 network, since one connection usually has a whole
 * one and could take a new address for every request. An IPv4 address in IPv6
 * form (`::ffff:203.0.113.9`, also in hexadecimal) counts as that IPv4
 * address. The result is as personal as the address: never log it.
 *
 * @param address - The client address of the request (`IRequestFields.clientAddress`).
 * @returns The IPv4 address, the network in CIDR notation, or any other text unchanged.
 */
export function clientNetworkOf(address: string): string {
  if (!isIPv6(address)) return address;
  // `node:net` also takes an address with a zone (`fe80::1%eth0`), which is no part of the network.
  const [ipv6 = ""] = address.split("%", 1);
  const ipv4 = embeddedIpv4Of(ipv6);
  if (ipv4 !== undefined) return ipv4;
  const network = hextetsOf(ipv6).slice(0, NETWORK_HEXTETS);
  return `${network.map((hextet) => hextet.toString(16)).join(":")}::/64`;
}
