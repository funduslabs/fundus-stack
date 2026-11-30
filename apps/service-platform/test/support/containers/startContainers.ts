import { startMailpit, startSpiceDb, startValkey } from "@fundusstack/testing";
import type { StartedContainers } from "../interfaces/StartedContainers.ts";
import { startPostgres } from "./startPostgres.ts";

/**
 * Starts PostgreSQL, SpiceDB, Valkey and Mailpit in parallel.
 */
export async function startContainers(): Promise<StartedContainers> {
  const [postgres, spiceDb, valkey, mailpit] = await Promise.all([
    startPostgres(),
    startSpiceDb(),
    startValkey(),
    startMailpit(),
  ]);
  return {
    postgres: postgres.endpoint,
    spiceDb: spiceDb.endpoint,
    valkey: valkey.endpoint,
    mailpit: mailpit.endpoint,
    postgresContainer: postgres.container,
    spiceDbContainer: spiceDb.container,
    containers: [postgres.container, spiceDb.container, valkey.container, mailpit.container],
  };
}
