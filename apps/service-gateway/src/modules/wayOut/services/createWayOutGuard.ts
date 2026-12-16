import type { IError, IResult, Logger } from "@fundusstack/core";
import { createProtectedAddressGuard, type ProtectedAddressGuard } from "@fundusstack/server";
import type { GatewayConfig } from "../../../config/interfaces/GatewayConfig.ts";
import { ALWAYS_BLOCKED_NETWORKS } from "../constants/ALWAYS_BLOCKED_NETWORKS.ts";
import { PRIVATE_NETWORKS } from "../constants/PRIVATE_NETWORKS.ts";

/**
 * The address guard of the way out: loopback, metadata and link-local
 * addresses, the configured networks of the cluster and further blocked
 * ones, the private networks when the configuration blocks them, and the
 * addresses `service-platform` and Valkey resolve to. The gateway creates
 * one at start and checks with it every connection to a server of a tenant,
 * customer services included (`createTenantTransport`).
 *
 * @param input - The configuration and the logger.
 * @returns The guard, or `invalid_config` for an entry that is no address or network.
 */
export function createWayOutGuard(input: {
  readonly config: GatewayConfig;
  readonly wayOut: NonNullable<GatewayConfig["wayOut"]>;
  readonly logger: Logger;
}): IResult<ProtectedAddressGuard, IError<"invalid_config">> {
  const { config, wayOut, logger } = input;
  const own = [config.platformUrl, ...(config.valkey === undefined ? [] : [config.valkey.url])];
  return createProtectedAddressGuard({
    protectedHosts: own.map((url) => new URL(url).hostname),
    forbidden: [
      ...ALWAYS_BLOCKED_NETWORKS,
      ...wayOut.clusterNetworks,
      ...wayOut.blockedNetworks,
      ...(wayOut.blockPrivateNetworks ? PRIVATE_NETWORKS : []),
    ],
    nat64Prefixes: wayOut.nat64Prefixes,
    onResolveFailed: (_host, error) =>
      logger.warn("a host of the installation cannot be resolved", { error }),
  });
}
