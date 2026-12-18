import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import type { PlatformConfig } from "../interfaces/PlatformConfig.ts";
import type { PlatformDatabase } from "../interfaces/PlatformDatabase.ts";

/**
 * Creates the connection pool of the application role. Connections open on
 * first use, so the service starts while PostgreSQL is still unreachable
 * and `GET /api/platform/v1/health/ready` reports it.
 */
export function createDatabase(config: PlatformConfig): PlatformDatabase {
  const client = postgres(config.database.url, {
    max: config.database.poolSize,
    onnotice: () => {},
    connection: { application_name: "service-platform" },
  });
  return drizzle({ client });
}
