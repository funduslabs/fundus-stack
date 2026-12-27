import { postgresUrl } from "@fundusstack/testing-sdk/environment";
import type { PlatformWorld } from "../interfaces/PlatformWorld.ts";

/**
 * Superuser connection URL, in the scenario's own database when it created
 * one, else in the run's database. The superuser bypasses row-level
 * security, so it sees every row. Only for the database tests
 * (`test/database/`): the service tests touch no data store.
 */
export function superuserUrl(world: PlatformWorld): string {
  const { postgres } = world.environment;
  return postgresUrl({
    endpoint: postgres,
    role: postgres.superuser,
    ...(world.database === undefined ? {} : { database: world.database }),
  });
}
