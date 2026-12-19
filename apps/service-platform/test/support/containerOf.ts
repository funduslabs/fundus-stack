import type { PlatformWorld } from "./interfaces/PlatformWorld.ts";

/**
 * The id of the container of a dependency a step names: `PostgreSQL` or `SpiceDB`.
 */
export function containerOf(world: PlatformWorld, dependency: string): string {
  if (dependency === "PostgreSQL") return world.environment.postgresContainerId;
  if (dependency === "SpiceDB") return world.environment.spiceDbContainerId;
  throw new Error(`Unknown dependency "${dependency}"; use PostgreSQL or SpiceDB.`);
}
