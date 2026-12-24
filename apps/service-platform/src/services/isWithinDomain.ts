import { hostnameOf } from "./hostnameOf.ts";

/**
 * Whether the host name of an address is that of a domain or lies below it,
 * however deep and whatever the ports.
 *
 * @param address - The address, `host` or `host:port`.
 * @param domain - The domain, `host` or `host:port`.
 * @returns Whether the domain covers the address.
 */
export function isWithinDomain(address: string, domain: string): boolean {
  const hostname = hostnameOf(address);
  const parent = hostnameOf(domain);
  return hostname === parent || hostname.endsWith(`.${parent}`);
}
