import { GenericContainer, Wait } from "testcontainers";
import type { IContainerImage } from "../interfaces/IContainerImage.ts";
import type { IStartedContainer } from "../interfaces/IStartedContainer.ts";
import type { IVaultEndpoint } from "../interfaces/IVaultEndpoint.ts";
import { CONTAINER_IMAGES } from "../constants/CONTAINER_IMAGES.ts";
import { onNetwork } from "./onNetwork.ts";

/** Port of Vault's HTTP API inside the container. */
const VAULT_PORT = 8200;

/** Name of Vault on the run's network. */
const NETWORK_NAME = "vault";

/** Root token of the test Vault. */
const ROOT_TOKEN = "fundus-test-root";

/**
 * Starts HashiCorp Vault in dev mode: in memory, unsealed, plain HTTP, a
 * KV v2 engine at `secret/` and a fixed root token. The test enables
 * further auth methods and engines over the HTTP API.
 *
 * @param input - The image, network and network name; the defaults when absent.
 * @returns The started container with Vault's address and root token.
 */
export async function startVault(input: IContainerImage = {}): Promise<IStartedContainer<IVaultEndpoint>> {
  const container = await onNetwork(
    new GenericContainer(input.image ?? CONTAINER_IMAGES.vault),
    input.network,
    input.name ?? NETWORK_NAME,
  )
    .withEnvironment({
      VAULT_DEV_ROOT_TOKEN_ID: ROOT_TOKEN,
      VAULT_DEV_LISTEN_ADDRESS: `0.0.0.0:${VAULT_PORT}`,
      SKIP_SETCAP: "true",
    })
    .withExposedPorts(VAULT_PORT)
    .withWaitStrategy(Wait.forHttp("/v1/sys/health", VAULT_PORT).forStatusCode(200))
    .start();
  return {
    container,
    endpoint: {
      url: `http://${container.getHost()}:${container.getMappedPort(VAULT_PORT)}`,
      rootToken: ROOT_TOKEN,
      ...(input.network === undefined
        ? {}
        : { networkUrl: `http://${input.name ?? NETWORK_NAME}:${VAULT_PORT}` }),
    },
  };
}
