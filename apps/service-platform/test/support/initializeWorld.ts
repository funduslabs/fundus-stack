import { randomBytes } from "node:crypto";
import type { PlatformWorld } from "./interfaces/PlatformWorld.ts";
import type { TestEnvironment } from "./interfaces/TestEnvironment.ts";

/**
 * Gives the world of a new scenario its state: the shared environment, a
 * random scenario id, and empty tenants, principals, values and exchanges.
 * Called by the `Before` hook, so no state leaks between scenarios.
 */
export function initializeWorld(world: PlatformWorld, environment: TestEnvironment): void {
  world.environment = environment;
  world.scenarioId = randomBytes(4).toString("hex");
  world.tenants = new Map();
  world.principals = new Map();
  world.values = new Map();
  world.pendingRequest = { headers: {} };
  world.exchanges = [];
}
