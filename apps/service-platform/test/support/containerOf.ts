import type { StartedTestContainer } from "testcontainers";
import type { PlatformWorld } from "./interfaces/PlatformWorld.ts";

/**
 * The container of a dependency a step names: `PostgreSQL` or `SpiceDB`.
 */
export function containerOf(world: PlatformWorld, dependency: string): StartedTestContainer {
  if (dependency === "PostgreSQL") return world.environment.postgresContainer;
  if (dependency === "SpiceDB") return world.environment.spiceDbContainer;
  throw new Error(`Unknown dependency "${dependency}"; use PostgreSQL or SpiceDB.`);
}
