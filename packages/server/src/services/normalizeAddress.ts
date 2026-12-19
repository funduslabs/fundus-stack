/**
 * An IPv4 address mapped into IPv6 (`::ffff:10.0.0.1`) as plain IPv4.
 *
 * @param address - An IPv4 or IPv6 address as text.
 * @returns The plain IPv4 address for a mapped one, otherwise the address unchanged.
 */
export function normalizeAddress(address: string): string {
  return address.toLowerCase().startsWith("::ffff:") && address.includes(".") ? address.slice(7) : address;
}
