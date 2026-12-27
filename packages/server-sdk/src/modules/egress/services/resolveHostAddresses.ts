import { lookup } from "node:dns/promises";
import { isIP } from "node:net";

/**
 * Every address of the given hosts (IP literals as they are), for the
 * `forbidden` list of `createAddressGuard`: a service resolves the hosts of
 * its own infrastructure at start and again periodically. Fails when a host
 * cannot be resolved.
 *
 * @param hosts - The host names or IP literals to resolve.
 * @returns Every IPv4 and IPv6 address of the hosts, without duplicates.
 */
export async function resolveHostAddresses(hosts: readonly string[]): Promise<string[]> {
  const resolved = await Promise.all(
    hosts.map(async (hostname) => {
      const host = hostname.replace(/^\[(.*)\]$/u, "$1");
      if (isIP(host) !== 0) return [host];
      return (await lookup(host, { all: true })).map((entry) => entry.address);
    }),
  );
  return [...new Set(resolved.flat())].toSorted();
}
