import type { GenericContainer, StartedNetwork } from "testcontainers";

/**
 * The container on the run's network under a name, when a network is
 * given; unchanged otherwise.
 */
export function onNetwork(
  container: GenericContainer,
  network: StartedNetwork | undefined,
  name: string,
): GenericContainer {
  return network === undefined ? container : container.withNetwork(network).withNetworkAliases(name);
}
