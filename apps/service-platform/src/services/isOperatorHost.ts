import type { IPlatformConfig } from "../interfaces/IPlatformConfig.ts";

/**
 * Whether the host of a request is the operator address: the domain of its
 * own where operators sign in and manage tenants (`operatorAddress`). It
 * belongs to no tenant, and nothing answers there while no operators or no
 * operator address are configured.
 *
 * @param config - The configuration of the platform, with the operators and their address.
 * @param host - The `Host` of the request, in any case.
 * @returns Whether it is the operator address.
 */
export function isOperatorHost(config: IPlatformConfig, host: string): boolean {
  return config.operators.length > 0 && config.operatorAddress === host.toLowerCase();
}
