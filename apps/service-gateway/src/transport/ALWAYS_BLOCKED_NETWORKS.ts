/**
 * What the way out refuses in every installation besides the metadata,
 * loopback and link-local addresses of `createAddressGuard`: multicast and
 * reserved ranges, and the translation and tunnelling ranges that carry an
 * IPv4 address the guard does not read (6to4, Teredo, local-use NAT64).
 */
export const ALWAYS_BLOCKED_NETWORKS = [
  "224.0.0.0/4",
  "240.0.0.0/4",
  "ff00::/8",
  "2002::/16",
  "2001::/32",
  "64:ff9b:1::/48",
] as const;
