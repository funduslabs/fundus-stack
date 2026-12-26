import { postgresUrl } from "@fundusstack/testing-sdk/environment";
import type { PlatformWorld } from "../interfaces/PlatformWorld.ts";

/**
 * Connection URL of the service's application role, in the scenario's own
 * database when it created one, else in the run's database. Only for the
 * database tests (`test/database/`): the service tests touch no data store.
 */
export function applicationUrl(world: PlatformWorld): string {
  const { postgres } = world.environment;
  return postgresUrl({
    endpoint: postgres,
    role: postgres.application,
    ...(world.database === undefined ? {} : { database: world.database }),
  });
}
