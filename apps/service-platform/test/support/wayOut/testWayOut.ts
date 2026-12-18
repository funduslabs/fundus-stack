/** A network the tests configure as the cluster of the installation; no host of the run is in it. */
const CLUSTER_NETWORK = "10.213.0.0/16";

/** A network the tests configure as blocked (TEST-NET-1). */
const BLOCKED_NETWORK = "192.0.2.0/24";

/**
 * The `gateway.wayOut` section of a test gateway.
 *
 * @param input - The port, the address it listens on (all when absent) and
 *   whether it blocks private networks.
 * @returns The section.
 */
export function testWayOut(input: {
  readonly port: number;
  readonly host?: string;
  readonly shouldBlockPrivateNetworks?: boolean;
}): Readonly<Record<string, unknown>> & { readonly port: number } {
  return { clusterNetworks: [CLUSTER_NETWORK], blockedNetworks: [BLOCKED_NETWORK], ...input };
}
