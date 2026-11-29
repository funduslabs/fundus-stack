import { GenericContainer, Wait } from "testcontainers";
import type { StartedContainer } from "../interfaces/StartedContainer.ts";
import type { ValkeyEndpoint } from "../interfaces/ValkeyEndpoint.ts";
import { containerImages } from "./containerImages.ts";

/** Port Valkey listens on inside the container. */
const VALKEY_PORT = 6379;

/**
 * Starts Valkey without persistence.
 */
export async function startValkey(): Promise<StartedContainer<ValkeyEndpoint>> {
  const container = await new GenericContainer(containerImages.valkey)
    .withCommand(["valkey-server", "--save", "", "--appendonly", "no"])
    .withExposedPorts(VALKEY_PORT)
    .withWaitStrategy(Wait.forLogMessage(/Ready to accept connections/))
    .start();
  return {
    container,
    endpoint: { url: `redis://${container.getHost()}:${container.getMappedPort(VALKEY_PORT)}` },
  };
}
