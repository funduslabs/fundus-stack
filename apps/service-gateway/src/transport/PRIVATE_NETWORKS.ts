/**
 * The private networks that `wayOut.shouldBlockPrivateNetworks` blocks: RFC 1918,
 * shared address space (carrier-grade NAT), IETF protocol assignments,
 * benchmarking, and unique and site local IPv6.
 */
export const PRIVATE_NETWORKS = [
  "10.0.0.0/8",
  "100.64.0.0/10",
  "172.16.0.0/12",
  "192.0.0.0/24",
  "192.168.0.0/16",
  "198.18.0.0/15",
  "fc00::/7",
  "fec0::/10",
] as const;
