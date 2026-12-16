import type { PlatformConfig } from "../config/interfaces/PlatformConfig.ts";

/**
 * Whether the host of a request is the platform's address inside the
 * installation (`internalAddress`), where the other services call it. It
 * belongs to no tenant: there the tenant comes from the verified JWT.
 */
export function isInternalHost(config: PlatformConfig, host: string): boolean {
  return config.internalAddress !== undefined && config.internalAddress === host.toLowerCase();
}
