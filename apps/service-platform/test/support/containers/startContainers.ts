import { startMailpit, startPostgres, startSpiceDb, startValkey } from "@fundusstack/testing";
import type { StartedNetwork } from "testcontainers";
import type { StartedContainers } from "../interfaces/StartedContainers.ts";

/**
 * Starts PostgreSQL, SpiceDB, Valkey and Mailpit in parallel on the run's
 * network, where the services' containers reach them by name.
 */
export async function startContainers(network: StartedNetwork): Promise<StartedContainers> {
  const [postgres, spiceDb, valkey, mailpit] = await Promise.all([
    startPostgres({ database: "platform", network }),
    startSpiceDb({ network }),
    startValkey({ network }),
    startMailpit({ network }),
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
