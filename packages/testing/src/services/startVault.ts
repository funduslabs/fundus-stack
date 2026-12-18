import { GenericContainer, Wait } from "testcontainers";
import type { ContainerImageInput } from "../interfaces/ContainerImageInput.ts";
import type { StartedContainer } from "../interfaces/StartedContainer.ts";
import type { VaultEndpoint } from "../interfaces/VaultEndpoint.ts";
import { containerImages } from "../constants/containerImages.ts";

/** Port of Vault's HTTP API inside the container. */
const VAULT_PORT = 8200;

/** Root token of the test Vault. */
const ROOT_TOKEN = "fundus-test-root";

/**
 * Starts HashiCorp Vault in dev mode: in memory, unsealed, plain HTTP, a
 * KV v2 engine at `secret/` and a fixed root token. The test enables
 * further auth methods and engines over the HTTP API.
 */
export async function startVault(input: ContainerImageInput = {}): Promise<StartedContainer<VaultEndpoint>> {
  const container = await new GenericContainer(input.image ?? containerImages.vault)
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
    },
  };
}
