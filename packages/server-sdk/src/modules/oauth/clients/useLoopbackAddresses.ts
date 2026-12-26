import { type IMemoized, memoize } from "@fundusstack/platform-sdk/core";
import { BlockList } from "node:net";

/** The loopback networks, which only `isLoopbackAllowed` lets a client call. */
export const useLoopbackAddresses: IMemoized<BlockList> = memoize(() => {
  const loopback = new BlockList();
  loopback.addSubnet("127.0.0.0", 8, "ipv4");
  loopback.addAddress("::1", "ipv6");
  loopback.addSubnet("::ffff:127.0.0.0", 104, "ipv6");
  return loopback;
});
