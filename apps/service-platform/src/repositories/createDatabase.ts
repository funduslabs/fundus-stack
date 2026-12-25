import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import type { ICreateDatabaseArgs } from "../interfaces/ICreateDatabaseArgs.ts";
import type { IPlatformDatabase } from "../interfaces/IPlatformDatabase.ts";
import { useConnectionWaits } from "../clients/useConnectionWaits.ts";
import { limitConnectionWait } from "./limitConnectionWait.ts";

/**
 * Creates the connection pool of the application role. Connections open on
 * first use, so the service starts while PostgreSQL is still unreachable
 * and `GET /api/platform/v1/health/ready` reports it. A query or transaction
 * waits `database.connectionWait` for a free one at most (`limitConnectionWait`).
 *
 * @param input - The URL, the pool size, the longest wait and what to do with a nested connection.
 * @returns The Drizzle database over the pool.
 */
export function createDatabase(input: ICreateDatabaseArgs): IPlatformDatabase {
  const client = postgres(input.url, {
    max: input.poolSize,
    queue_timeout: input.connectionWait / 1000,
    onnotice: () => {},
    connection: { application_name: "service-platform" },
  });
  return limitConnectionWait(drizzle({ client }), {
    waitMs: input.connectionWait,
    onExceeded: () => useConnectionWaits().countExceeded(),
    onNested: input.onNested,
  });
}
