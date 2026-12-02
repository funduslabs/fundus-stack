/** IPv4 in the low 32 bits of IPv4-mapped (`::ffff:0:0/96`), NAT64 (`64:ff9b::/96`) and IPv4-compatible (`::/96`) addresses. */
const EMBEDDED_IPV4 = /^(?:::ffff:|64:ff9b::|::)([0-9a-f]{1,4}):([0-9a-f]{1,4})$/u;

/**
 * The IPv4 address an IPv6 address carries in its low 32 bits, for the
 * prefixes that translate to IPv4 (`::ffff:a9fe:a9fe` → `169.254.169.254`),
 * else `undefined`.
 */
export function embeddedIpv4Of(ipv6: string): string | undefined {
  const canonical = new URL(`http://[${ipv6}]`).hostname.slice(1, -1);
  const match = EMBEDDED_IPV4.exec(canonical);
  if (match === null) return undefined;
  const high = Number.parseInt(match[1] ?? "0", 16);
  const low = Number.parseInt(match[2] ?? "0", 16);
  return [high >> 8, high & 0xff, low >> 8, low & 0xff].join(".");
}
