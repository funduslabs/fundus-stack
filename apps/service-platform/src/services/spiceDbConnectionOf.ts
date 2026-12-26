import type { ISpiceDbConnection } from "@fundusstack/server-sdk/spicedb";
import type { IPlatformConfig } from "../interfaces/IPlatformConfig.ts";

/**
 * Where SpiceDB is, of `platform.spiceDb`; used through `@fundusstack/server-sdk/spicedb`.
 *
 * @param config - The platform configuration.
 * @returns The address and the preshared key of SpiceDB.
 */
export function spiceDbConnectionOf(config: IPlatformConfig): ISpiceDbConnection {
  return { url: config.spiceDb.url, presharedKey: config.spiceDb.presharedKey };
}
