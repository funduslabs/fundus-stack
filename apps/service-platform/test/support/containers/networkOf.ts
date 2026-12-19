import { getContainerRuntimeClient, StartedNetwork } from "testcontainers";
import type { SharedInfrastructure } from "../interfaces/SharedInfrastructure.ts";

/**
 * The run's network, which `scripts/runFeatures.ts` started, for this
 * worker's containers. The worker never stops it.
 */
export async function networkOf(shared: SharedInfrastructure): Promise<StartedNetwork> {
  const client = await getContainerRuntimeClient();
  return new StartedNetwork(
    client,
    shared.network.name,
    client.container.dockerode.getNetwork(shared.network.id),
  );
}
