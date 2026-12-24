/**
 * The host name of an address (`host` or `host:port`), without its port.
 *
 * @param address - The address.
 * @returns The host name.
 */
export function hostnameOf(address: string): string {
  return address.split(":")[0] ?? address;
}
