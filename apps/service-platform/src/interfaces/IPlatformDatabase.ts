import type { PostgresJsDatabase } from "drizzle-orm/postgres-js";
import type { Sql } from "postgres";

/**
 * The Drizzle database of the application role: the pool every request and
 * the outbox dispatcher use. Repositories receive a transaction of it,
 * never the database itself; `$client` is the pool, closed at shutdown.
 */
export type IPlatformDatabase = PostgresJsDatabase & { readonly $client: Sql };
