import type { GenericContainer, StartedNetwork } from "testcontainers";

/**
 * The container on the run's network under a name, when a network is
 * given; unchanged otherwise.
 *
 * @param container - The container still to be started.
 * @param network - The run's network, or `undefined` when the run uses none.
 * @param name - The alias under which other containers reach this one.
 * @returns The same container, joined to the network when one is given.
 */
export function onNetwork(
  container: GenericContainer,
  network: StartedNetwork | undefined,
  name: string,
): GenericContainer {
  return network === undefined ? container : container.withNetwork(network).withNetworkAliases(name);
}
