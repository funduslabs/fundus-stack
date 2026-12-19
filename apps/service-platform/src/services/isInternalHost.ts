import type { IPlatformConfig } from "../interfaces/IPlatformConfig.ts";

/**
 * Whether the host of a request is the platform's address inside the
 * installation (`internalAddress`), where the other services call it. It
 * belongs to no tenant: there the tenant comes from the verified JWT.
 *
 * @param config - The configuration of the platform, with `internalAddress`.
 * @param host - The `Host` of the request, in any case.
 * @returns Whether it is the internal address.
 */
export function isInternalHost(config: IPlatformConfig, host: string): boolean {
  return config.internalAddress !== undefined && config.internalAddress === host.toLowerCase();
}
