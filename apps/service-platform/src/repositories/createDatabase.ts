import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import type { IPlatformConfig } from "../interfaces/IPlatformConfig.ts";
import type { IPlatformDatabase } from "../interfaces/IPlatformDatabase.ts";

/**
 * Creates the connection pool of the application role. Connections open on
 * first use, so the service starts while PostgreSQL is still unreachable
 * and `GET /api/platform/v1/health/ready` reports it.
 */
export function createDatabase(config: IPlatformConfig): IPlatformDatabase {
  const client = postgres(config.database.url, {
    max: config.database.poolSize,
    onnotice: () => {},
    connection: { application_name: "service-platform" },
  });
  return drizzle({ client });
}
