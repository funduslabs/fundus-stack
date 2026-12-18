/** An IPv4 address mapped into IPv6 (`::ffff:10.0.0.1`) as plain IPv4. */
export function normalizeAddress(address: string): string {
  return address.toLowerCase().startsWith("::ffff:") && address.includes(".") ? address.slice(7) : address;
}
