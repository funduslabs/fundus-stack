import { startPostgres, startSpiceDb } from "@fundusstack/testing-sdk/environment";
import type { FreshInstallation } from "../interfaces/FreshInstallation.ts";
import type { PlatformWorld } from "../interfaces/PlatformWorld.ts";

/**
 * Starts the empty data stores of a fresh installation on the run's network,
 * named after the scenario: a PostgreSQL on a tmpfs and a SpiceDB in memory.
 * The services the scenario starts afterwards use them instead of the run's.
 */
export async function startFreshInstallation(world: PlatformWorld): Promise<FreshInstallation> {
  const { network } = world.environment;
  const [postgres, spiceDb] = await Promise.all([
    startPostgres({ database: "platform", network, name: `postgres.${world.scenarioId}.test.internal` }),
    startSpiceDb({ network, name: `spicedb.${world.scenarioId}.test.internal` }),
  ]);
  return {
    postgres: postgres.endpoint,
    spiceDb: spiceDb.endpoint,
    containers: [postgres.container, spiceDb.container],
  };
}
