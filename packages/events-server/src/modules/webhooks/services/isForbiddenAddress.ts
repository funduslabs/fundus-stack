import { isIPv4 } from "node:net";
import type { IIsForbiddenAddressArgs } from "../interfaces/IIsForbiddenAddressArgs.ts";
import { usePrivateAddresses } from "../clients/usePrivateAddresses.ts";

/** IPv4 written as an IPv6 address, `::ffff:10.0.0.1`. */
const MAPPED_IPV4 = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/iu;

/**
 * Whether a webhook endpoint must not be reached at this address: a
 * private, loopback, link-local or otherwise reserved address
 * (`usePrivateAddresses`) that `allowed` does not list.
 *
 * @param input - The resolved IP address of the endpoint and the addresses that are allowed despite being reserved.
 * @returns `true` when the address is reserved and not allowed, `false` when the endpoint may be reached.
 */
export function isForbiddenAddress(input: IIsForbiddenAddressArgs): boolean {
  const address = MAPPED_IPV4.exec(input.address)?.[1] ?? input.address;
  if (input.allowed.includes(address)) return false;
  return usePrivateAddresses().check(address, isIPv4(address) ? "ipv4" : "ipv6");
}
