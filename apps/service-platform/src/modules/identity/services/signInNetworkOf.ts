import { clientNetworkOf } from "@fundusstack/server-sdk/http";

/** How many hextets of an IPv6 network name its /48. */
const SITE_HEXTETS = 3;

/**
 * The network by which the sign-ins of an address are counted: the IPv4
 * address, and of IPv6 the /48, the most a single connection usually gets.
 * Its /64 networks (`clientNetworkOf`) are no limit for somebody who has
 * hundreds of them. People who share a /48 share only the sign-ins of the
 * same address.
 *
 * @param address - The client address of the request.
 * @returns The address or the network; as personal as the address, never log it.
 */
export function signInNetworkOf(address: string): string {
  const network = clientNetworkOf(address);
  if (!network.endsWith("::/64")) return network;
  return `${network.split(":").slice(0, SITE_HEXTETS).join(":")}::/48`;
}
