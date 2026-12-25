import { randomBytes } from "node:crypto";
import { createTestClient } from "./createTestClient.ts";
import type { PlatformWorld } from "./interfaces/PlatformWorld.ts";
import type { TestEnvironment } from "./interfaces/TestEnvironment.ts";
import { EXCLUSIVE_TAG } from "./exclusiveTag.ts";
import { REPLICA_TAG } from "./replicaTag.ts";
import { certificateValueOf } from "./registry/certificateValueOf.ts";
import { webhookReceiverUrlOf } from "./webhooks/webhookReceiverUrlOf.ts";

/**
 * Gives the world of a new scenario its state: the shared environment, a
 * random scenario id (remembered as `{scenario}`), the scenario's own URL at
 * the webhook receiver (`{webhookReceiver}`), the certificates of the customer service
 * features (`{customerAuthority}`, `{otherCustomerAuthority}` and the certificate that is
 * no authority, `{customerServerCertificate}`), its own client, and empty tenants,
 * principals, values, exchanges, replicas, paused containers, host pages and
 * real browsers, and whether its tags (`tags`) let it start replicas.
 * Called by the `Before` hook, so no state leaks between scenarios.
 */
export function initializeWorld(
  world: PlatformWorld,
  environment: TestEnvironment,
  tags: readonly string[],
): void {
  world.environment = environment;
  world.scenarioId = randomBytes(4).toString("hex");
  world.tenants = new Map();
  world.principals = new Map();
  world.values = new Map([
    ["scenario", world.scenarioId],
    ["servicePort", String(environment.service.port)],
    ["webhookReceiver", webhookReceiverUrlOf(environment, world.scenarioId)],
    ["customerAuthority", certificateValueOf("authority-one.pem")],
    ["otherCustomerAuthority", certificateValueOf("authority-two.pem")],
    ["customerServerCertificate", certificateValueOf("server-certificate.pem")],
    // The receiver's port under a name that resolves to loopback, which the way out never reaches.
    ["webhookReceiverByName", byLoopbackName(webhookReceiverUrlOf(environment, world.scenarioId))],
  ]);
  world.client = createTestClient();
  world.browsers = new Map();
  world.clientKeys = new Map();
  world.jwksServers = [];
  world.backgroundRequests = [];
  world.simultaneousStatuses = [];
  world.simultaneousErrorCodes = [];
  world.heldRequests = new Map();
  world.pendingRequest = { headers: {} };
  world.exchanges = [];
  world.recordExchange = (exchange) => {
    world.exchanges.push(exchange);
  };
  world.startsReplicas = tags.includes(REPLICA_TAG);
  world.runsAlone = tags.includes(EXCLUSIVE_TAG);
  world.replicas = [];
  world.replicaMetricsUrls = [];
  world.hostServers = [];
  delete world.servicePort;
  world.gatewayPorts = [];
  delete world.startFailure;
  delete world.installationConfigFile;
  delete world.lastCommand;
  world.pausedContainers = [];
  world.eventStreams = new Map();
  world.hostPages = [];
  world.browserContexts = new Map();
  world.browserRedirects = [];
  world.browserErrors = [];
  delete world.browserPage;
  delete world.lastStream;
  delete world.database;
  delete world.installation;
  delete world.targetServer;
  delete world.identityProviderServer;
  delete world.secretSourceServer;
  delete world.wayOut;
  delete world.publicAuthorityFile;
}

/** The URL with `localhost` as its host, keeping port and path. */
function byLoopbackName(url: string): string {
  const named = new URL(url);
  named.hostname = "localhost";
  return named.href;
}
