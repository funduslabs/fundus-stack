import { GenericContainer, Wait } from "testcontainers";
import type { IStartedContainer } from "../interfaces/IStartedContainer.ts";
import type { IValkeyEndpoint } from "../interfaces/IValkeyEndpoint.ts";
import { CONTAINER_IMAGES } from "../constants/CONTAINER_IMAGES.ts";
import type { IContainerImage } from "../interfaces/IContainerImage.ts";
import { onNetwork } from "./onNetwork.ts";

/** Port Valkey listens on inside the container. */
const VALKEY_PORT = 6379;

/** Name of Valkey on the run's network. */
const NETWORK_NAME = "valkey";

/**
 * Starts Valkey without persistence. It is ready once it logs so and its
 * mapped port accepts connections, which can come later than the log line.
 *
 * @param input - The image, network and network name; the defaults when absent.
 * @returns The started container with Valkey's address.
 */
export async function startValkey(input: IContainerImage = {}): Promise<IStartedContainer<IValkeyEndpoint>> {
  const container = await onNetwork(
    new GenericContainer(input.image ?? CONTAINER_IMAGES.valkey),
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
