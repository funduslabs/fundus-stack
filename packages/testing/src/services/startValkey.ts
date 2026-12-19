import { GenericContainer, Wait } from "testcontainers";
import type { StartedContainer } from "../interfaces/StartedContainer.ts";
import type { ValkeyEndpoint } from "../interfaces/ValkeyEndpoint.ts";
import { containerImages } from "../constants/containerImages.ts";
import type { ContainerImageInput } from "../interfaces/ContainerImageInput.ts";
import { onNetwork } from "./onNetwork.ts";

/** Port Valkey listens on inside the container. */
const VALKEY_PORT = 6379;

/** Name of Valkey on the run's network. */
const NETWORK_NAME = "valkey";

/**
 * Starts Valkey without persistence. It is ready once it logs so and its
 * mapped port accepts connections, which can come later than the log line.
 */
export async function startValkey(
  input: ContainerImageInput = {},
): Promise<StartedContainer<ValkeyEndpoint>> {
  const container = await onNetwork(
    new GenericContainer(input.image ?? containerImages.valkey),
    input.network,
    input.name ?? NETWORK_NAME,
  )
    .withCommand(["valkey-server", "--save", "", "--appendonly", "no"])
    .withExposedPorts(VALKEY_PORT)
    .withWaitStrategy(
      Wait.forAll([Wait.forLogMessage(/Ready to accept connections/), Wait.forListeningPorts()]),
    )
    .start();
  return {
    container,
    endpoint: {
      url: `redis://${container.getHost()}:${container.getMappedPort(VALKEY_PORT)}`,
      ...(input.network === undefined
        ? {}
        : { networkUrl: `redis://${input.name ?? NETWORK_NAME}:${VALKEY_PORT}` }),
    },
  };
}
