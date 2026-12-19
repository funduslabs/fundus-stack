import type { ISpiceDbConnection } from "@fundusstack/authz";
import type { IPlatformConfig } from "../interfaces/IPlatformConfig.ts";

/**
 * Where SpiceDB is, of `platform.spiceDb`; used through `@fundusstack/authz`.
 *
 * @param config - The platform configuration.
 * @returns The address and the preshared key of SpiceDB.
 */
export function spiceDbConnectionOf(config: IPlatformConfig): ISpiceDbConnection {
  return { url: config.spiceDb.url, presharedKey: config.spiceDb.presharedKey };
}
