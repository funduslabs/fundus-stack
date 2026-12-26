import { hextetsOf } from "./hextetsOf.ts";

/** Prefixes whose low 32 bits are an IPv4 address: IPv4-mapped, IPv4-compatible, IPv4-translated (RFC 7915) and the NAT64 well-known prefix. */
const TRANSLATING_PREFIXES: readonly (readonly number[])[] = [
  [0, 0, 0, 0, 0, 0xffff],
  [0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0xffff, 0],
  [0x64, 0xff9b, 0, 0, 0, 0],
] as const;

/**
 * The IPv4 address an IPv6 address carries in its low 32 bits, for the
 * `/96` prefixes that translate to IPv4 (`::ffff:a9fe:a9fe` →
 * `169.254.169.254`): IPv4-mapped, IPv4-compatible, IPv4-translated, the NAT64 well-known
 * prefix `64:ff9b::/96` and the network-specific `nat64Prefixes` (their
 * first 96 bits as hextets). Else `undefined`.
 *
 * @param ipv6 - The IPv6 address as text.
 * @param nat64Prefixes - The network-specific NAT64 prefixes, each as the hextets of its first 96 bits.
 * @returns The embedded IPv4 address in dotted notation, or `undefined` when the address carries none.
 */
export function embeddedIpv4Of(
  ipv6: string,
  nat64Prefixes: readonly (readonly number[])[] = [],
): string | undefined {
  const hextets = hextetsOf(ipv6);
  const isTranslated = [...TRANSLATING_PREFIXES, ...nat64Prefixes].some((prefix) =>
    prefix.every((hextet, index) => hextets[index] === hextet),
  );
  // `::` and `::1` keep their IPv6 meaning (unspecified, loopback); IPv4-compatible addresses start at `::1:0`.
  if (!isTranslated || hextets.slice(0, 7).every((hextet) => hextet === 0)) return undefined;
  const high = hextets[6] ?? 0;
  const low = hextets[7] ?? 0;
  return [high >> 8, high & 0xff, low >> 8, low & 0xff].join(".");
}
