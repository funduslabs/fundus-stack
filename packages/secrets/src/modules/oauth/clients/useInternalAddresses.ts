import { type IMemoized, memoize } from "@fundusstack/core";
import { BlockList } from "node:net";
import type { InternalAddresses } from "../interfaces/InternalAddresses.ts";

/**
 * Address lists for the URL checks: `loopback` and every `internal`
 * network.
 */
export const useInternalAddresses: IMemoized<InternalAddresses> = memoize(() => {
  /** The loopback networks. */
  const loopback = new BlockList();
  loopback.addSubnet("127.0.0.0", 8, "ipv4");
  loopback.addAddress("::1", "ipv6");
  loopback.addSubnet("::ffff:127.0.0.0", 104, "ipv6");

  /** Every network that is not the public internet (RFC 6890 special purpose, multicast, documentation, NAT64), loopback included. */
  const internal = new BlockList();
  for (const [network, prefix] of [
    ["0.0.0.0", 8],
    ["10.0.0.0", 8],
    ["100.64.0.0", 10],
    ["127.0.0.0", 8],
    ["169.254.0.0", 16],
    ["172.16.0.0", 12],
    ["192.0.0.0", 24],
    ["192.0.2.0", 24],
    ["192.168.0.0", 16],
    ["198.18.0.0", 15],
    ["198.51.100.0", 24],
    ["203.0.113.0", 24],
    ["224.0.0.0", 4],
    ["240.0.0.0", 4],
  ] as const) {
    internal.addSubnet(network, prefix, "ipv4");
    internal.addSubnet(`::ffff:${network}`, 96 + prefix, "ipv6");
  }
  for (const [network, prefix] of [
    ["::", 128],
    ["::1", 128],
    ["fc00::", 7],
    ["fe80::", 10],
    ["ff00::", 8],
    ["64:ff9b::", 96],
    ["2001:db8::", 32],
  ] as const) {
    internal.addSubnet(network, prefix, "ipv6");
  }
  return { loopback, internal };
});
