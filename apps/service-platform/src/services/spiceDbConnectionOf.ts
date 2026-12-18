import type { ISpiceDbConnection } from "@fundusstack/authz";
import type { PlatformConfig } from "../interfaces/PlatformConfig.ts";

/**
 * Where SpiceDB is, of `platform.spiceDb`; used through `@fundusstack/authz`.
 *
 * @param config - The platform configuration.
 * @returns The address and the preshared key of SpiceDB.
 */
export function spiceDbConnectionOf(config: PlatformConfig): ISpiceDbConnection {
  return { url: config.spiceDb.url, presharedKey: config.spiceDb.presharedKey };
}
