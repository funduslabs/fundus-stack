import { GenericContainer, Wait } from "testcontainers";
import type { StartedContainer } from "../interfaces/StartedContainer.ts";
import type { ValkeyEndpoint } from "../interfaces/ValkeyEndpoint.ts";
import { containerImages } from "../constants/containerImages.ts";
import type { ContainerImageInput } from "../interfaces/ContainerImageInput.ts";

/** Port Valkey listens on inside the container. */
const VALKEY_PORT = 6379;

/**
 * Starts Valkey without persistence. It is ready once it logs so and its
 * mapped port accepts connections, which can come later than the log line.
 */
export async function startValkey(
  input: ContainerImageInput = {},
): Promise<StartedContainer<ValkeyEndpoint>> {
  const container = await new GenericContainer(input.image ?? containerImages.valkey)
    .withCommand(["valkey-server", "--save", "", "--appendonly", "no"])
    .withExposedPorts(VALKEY_PORT)
    .withWaitStrategy(
      Wait.forAll([Wait.forLogMessage(/Ready to accept connections/), Wait.forListeningPorts()]),
    )
    .start();
  return {
    container,
    endpoint: { url: `redis://${container.getHost()}:${container.getMappedPort(VALKEY_PORT)}` },
  };
}
