/** The 8 hextets of an IPv6 address, in any notation (compressed, upper case, embedded IPv4). */
export function hextetsOf(ipv6: string): number[] {
  // The WHATWG URL parser canonicalises: lower case, `::` compression, embedded IPv4 as hex.
  const canonical = new URL(`http://[${ipv6}]`).hostname.slice(1, -1);
  const [head = "", tail] = canonical.split("::");
  if (tail === undefined) return hextetsOfPart(head);
  const left = hextetsOfPart(head);
  const right = hextetsOfPart(tail);
  return [...left, ...Array.from({ length: 8 - left.length - right.length }, () => 0), ...right];
}

/** The hextets of one side of `::`. */
function hextetsOfPart(part: string): number[] {
  return part === "" ? [] : part.split(":").map((hextet) => Number.parseInt(hextet, 16));
}
