import { ok } from "node:assert/strict";
import type { IServiceContainer } from "@fundusstack/testing-sdk/environment";
import type { PlatformProcessInput } from "../interfaces/PlatformProcessInput.ts";
import type { PlatformWorld } from "../interfaces/PlatformWorld.ts";
import { REPLICA_TAG } from "../replicaTag.ts";
import { startService } from "./startService.ts";

/**
 * Starts a service process of the scenario's own (a replica), stopped after
 * the scenario. Only a scenario tagged `@replica` may, so that no two
 * scenarios hold replicas at the same time.
 */
export async function startReplica(
  world: PlatformWorld,
  input: PlatformProcessInput,
): Promise<IServiceContainer> {
  ok(world.startsReplicas, `A scenario that starts a replica needs the tag ${REPLICA_TAG}.`);
  const replica = await startService(input);
  world.replicas.push(replica);
  return replica;
}
