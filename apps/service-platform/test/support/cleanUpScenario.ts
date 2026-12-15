import { useDatabase } from "@fundusstack/testing";
import { closeServer } from "../stubs/closeServer.ts";
import type { PlatformWorld } from "./interfaces/PlatformWorld.ts";
import { setContainerPaused } from "./setContainerPaused.ts";

/**
 * Undoes what a scenario changed in the shared environment: closes its
 * pages and real browsers, resumes paused
 * containers, waits for requests still running, stops extra service processes and drops the scenario's own
 * database.
 */
export async function cleanUpScenario(world: PlatformWorld): Promise<void> {
  for (const stream of world.eventStreams.values()) stream.close();
  for (const page of world.hostPages) page.window.close();
  await Promise.all([...world.browserContexts.values()].map((context) => context.close()));
  await Promise.all(world.pausedContainers.map((container) => setContainerPaused(container, "running")));
  await Promise.allSettled(world.backgroundRequests);
  await Promise.all(world.replicas.map((replica) => replica.stop()));
  await Promise.all(world.jwksServers.map((jwks) => closeServer(jwks.server)));
  const database = world.database;
  if (database !== undefined) {
    await useDatabase(
      world.environment.postgres.url,
      (sql) => sql`drop database ${sql(database)} with (force)`,
    );
  }
}
