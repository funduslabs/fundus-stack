import type { PlatformConfig } from "../config/interfaces/PlatformConfig.ts";

/**
 * Whether the host of a request is the operator address: the domain of its
 * own where operators sign in and manage tenants (`operatorAddress`). It
 * belongs to no tenant, and nothing answers there while no operators or no
 * operator address are configured.
 */
export function isOperatorHost(config: PlatformConfig, host: string): boolean {
  return config.operators.length > 0 && config.operatorAddress === host.toLowerCase();
}
