import { randomBytes } from "node:crypto";
import type { GatewayWorld } from "./interfaces/GatewayWorld.ts";
import type { TestEnvironment } from "./interfaces/TestEnvironment.ts";

/**
 * Gives the world of a new scenario its state: the run's environment, a
 * random scenario id (remembered as `{scenario}`), and no exchanges, no
 * background requests and no pending headers. Called by the `Before` hook,
 * so no state leaks between scenarios.
 */
export function initializeWorld(world: GatewayWorld, environment: TestEnvironment): void {
  world.environment = environment;
  world.scenarioId = randomBytes(4).toString("hex");
  world.values = new Map([["scenario", world.scenarioId]]);
  world.backgroundRequests = [];
  world.exchanges = [];
  world.recordExchange = (exchange) => {
    world.exchanges.push(exchange);
  };
  world.pendingRequest = { headers: {} };
}
