import type { PlatformWorld } from "../interfaces/PlatformWorld.ts";

/**
 * A label list (`key=value,key=value`) narrowed to the requests of the
 * gateway's public port (`server_port`). The gateway also counts the calls
 * of its way out, whose `502`s for unreachable targets come from the
 * deliveries of other scenarios and carry the same method, status and
 * missing route.
 *
 * @param world - The scenario, whose environment knows the public port.
 * @param labelList - The labels the scenario names.
 * @returns The labels with the public port's.
 */
export function publicPortLabels(world: PlatformWorld, labelList: string): string {
  return `${labelList},server_port=${world.environment.service.port}`;
}
