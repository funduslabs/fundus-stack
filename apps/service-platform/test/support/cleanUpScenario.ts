import { useDatabase } from "@fundusstack/testing";
import { closeServer } from "../stubs/closeServer.ts";
import { claimOutboxAtCommit } from "./database/claimOutboxAtCommit.ts";
import { restoreOperators } from "./identity/restoreOperators.ts";
import type { PlatformWorld } from "./interfaces/PlatformWorld.ts";
import { setContainerPaused } from "./setContainerPaused.ts";
import { writeTestRelationships } from "./spiceDb/writeTestRelationships.ts";

/**
 * Undoes what a scenario changed in the shared environment: closes its
 * pages and real browsers, stops the busy replica of the outbox, resumes paused
 * containers, waits for requests still running, stops extra service processes, writes the relationships a
 * scenario took from SpiceDB again, puts the operators of the run
 * back when a scenario started a service with others, and drops the scenario's own database.
 */
export async function cleanUpScenario(world: PlatformWorld): Promise<void> {
  for (const stream of world.eventStreams.values()) stream.close();
  for (const page of world.hostPages) page.window.close();
  await Promise.all([...world.browserContexts.values()].map((context) => context.close()));
  if (world.outboxClaimedAtCommit) await claimOutboxAtCommit(world, "off");
  await Promise.all(world.pausedContainers.map((container) => setContainerPaused(container, "running")));
  await Promise.allSettled(world.backgroundRequests);
  await Promise.all(world.replicas.map((replica) => replica.stop()));
  await Promise.all(world.hostServers.map((server) => server.stop()));
  await world.targetServer?.close();
  await writeTestRelationships(world.environment.spiceDb, {
    operation: "touch",
    relationships: world.removedRelationships,
  });
  await Promise.all(world.jwksServers.map((jwks) => closeServer(jwks.server)));
  // Their clients, the stopped replicas, are gone, so no connection keeps them open.
  for (const server of world.mailServers) server.close();
  if (world.operatorsReconfigured) {
    await restoreOperators(world.environment, { resetHarness: world.harnessOperatorErased });
  }
  const database = world.database;
  if (database !== undefined) {
    await useDatabase(
      world.environment.postgres.url,
      (sql) => sql`drop database ${sql(database)} with (force)`,
    );
  }
}
