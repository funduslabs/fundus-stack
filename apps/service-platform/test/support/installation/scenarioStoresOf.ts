import type { PlatformWorld } from "../interfaces/PlatformWorld.ts";
import type { TestConfigInput } from "../interfaces/TestConfigInput.ts";

/**
 * The data stores a service the scenario starts uses, as settings of its test
 * configuration: those of the scenario's fresh installation, else the
 * scenario's own database on the run's PostgreSQL (database tests), else none,
 * so the run's.
 */
export function scenarioStoresOf(
  world: PlatformWorld,
): Partial<Pick<TestConfigInput, "postgres" | "spiceDb" | "database">> {
  if (world.installation !== undefined) {
    return { postgres: world.installation.postgres, spiceDb: world.installation.spiceDb };
  }
  return world.database === undefined ? {} : { database: world.database };
}
