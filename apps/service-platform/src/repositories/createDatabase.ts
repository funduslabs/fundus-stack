import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import type { IPlatformConfig } from "../interfaces/IPlatformConfig.ts";
import type { IPlatformDatabase } from "../interfaces/IPlatformDatabase.ts";
import { useConnectionWaits } from "../clients/useConnectionWaits.ts";
import { limitConnectionWait } from "./limitConnectionWait.ts";

/**
 * Creates the connection pool of the application role. Connections open on
 * first use, so the service starts while PostgreSQL is still unreachable
 * and `GET /api/platform/v1/health/ready` reports it. A transaction waits
 * `database.connectionWait` for a free one at most (`limitConnectionWait`).
 *
 * @param config - The `database` section of the configuration: the URL, the pool size and the longest wait.
 * @returns The Drizzle database over the pool.
 */
export function createDatabase(config: IPlatformConfig["database"]): IPlatformDatabase {
  const client = postgres(config.url, {
    max: config.poolSize,
    onnotice: () => {},
    connection: { application_name: "service-platform" },
  });
  return limitConnectionWait(drizzle({ client }), {
    waitMs: config.connectionWait,
    onExceeded: () => useConnectionWaits().countExceeded(),
  });
}
