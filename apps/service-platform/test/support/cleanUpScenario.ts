import type { PlatformWorld } from "./interfaces/PlatformWorld.ts";
import { setContainerPaused } from "./setContainerPaused.ts";
import { webhookReceiverPathOf } from "./webhooks/webhookReceiverPathOf.ts";

/**
 * Undoes what a scenario changed in the shared environment: closes its
 * pages and real browsers, resumes paused containers, waits for requests
 * still running, answers the requests the webhook receiver holds for it and
 * forgets the answers it set there, stops extra service processes and
 * servers (identity providers included), and stops the data stores of its fresh installation. It touches
 * no data store itself.
 */
export async function cleanUpScenario(world: PlatformWorld): Promise<void> {
  for (const stream of world.eventStreams.values()) stream.close();
  for (const page of world.hostPages) page.window.close();
  await Promise.all([...world.browserContexts.values()].map((context) => context.close()));
  await Promise.all(world.pausedContainers.map((container) => setContainerPaused(container, "running")));
  await Promise.allSettled(world.backgroundRequests);
  await world.environment.webhookReceiver.clear(webhookReceiverPathOf(world.scenarioId));
  await Promise.all(world.replicas.map((replica) => replica.stop()));
  await Promise.all(world.hostServers.map((server) => server.stop()));
  await world.targetServer?.close();
  await world.identityProviderServer?.container.stop();
  await world.secretSourceServer?.container.stop();
  await Promise.all(world.jwksServers.map((jwks) => jwks.container.stop()));
  await Promise.all(world.mailServers.map((server) => server.stop()));
  await Promise.all((world.installation?.containers ?? []).map((container) => container.stop()));
}
