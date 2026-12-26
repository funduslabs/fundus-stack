import { type IMemoized, memoize } from "@fundusstack/platform-sdk/core";
import { BlockList } from "node:net";

/**
 * Addresses a webhook endpoint must not reach (server-side request
 * forgery): unspecified, loopback, private, carrier-grade NAT, link-local
 * (cloud metadata), benchmarking, multicast and reserved ranges of IPv4,
 * and their IPv6 counterparts including unique-local addresses and the
 * local-use IPv4/IPv6 translation prefix (RFC 8215).
 */
export const usePrivateAddresses: IMemoized<BlockList> = memoize(createPrivateAddresses);

/** Builds the block list. */
function createPrivateAddresses(): BlockList {
  const list = new BlockList();
  const ipv4: readonly [string, number][] = [
    ["0.0.0.0", 8],
    ["10.0.0.0", 8],
    ["100.64.0.0", 10],
    ["127.0.0.0", 8],
    ["169.254.0.0", 16],
    ["172.16.0.0", 12],
    ["192.0.0.0", 24],
    ["192.168.0.0", 16],
    ["198.18.0.0", 15],
    ["224.0.0.0", 4],
    ["240.0.0.0", 4],
  ];
  for (const [network, prefix] of ipv4) list.addSubnet(network, prefix, "ipv4");
  const ipv6: readonly [string, number][] = [
    ["::", 128],
    ["::1", 128],
    ["64:ff9b:1::", 48],
    ["fc00::", 7],
    ["fe80::", 10],
    ["ff00::", 8],
  ];
  for (const [network, prefix] of ipv6) list.addSubnet(network, prefix, "ipv6");
  return list;
}
