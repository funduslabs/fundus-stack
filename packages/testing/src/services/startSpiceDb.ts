import { GenericContainer, Wait } from "testcontainers";
import type { SpiceDbEndpoint } from "../interfaces/SpiceDbEndpoint.ts";
import type { StartedContainer } from "../interfaces/StartedContainer.ts";
import { containerImages } from "../constants/containerImages.ts";
import type { ContainerImageInput } from "../interfaces/ContainerImageInput.ts";

/** Port of SpiceDB's HTTP API inside the container. */
const HTTP_PORT = 8443;

/** Preshared key of the test SpiceDB. */
const PRESHARED_KEY = "fundus-test-key";

/**
 * Starts SpiceDB with the in-memory datastore and the HTTP API enabled. The
 * service writes its schema at start.
 */
export async function startSpiceDb(
  input: ContainerImageInput = {},
): Promise<StartedContainer<SpiceDbEndpoint>> {
  const container = await new GenericContainer(input.image ?? containerImages.spiceDb)
    .withCommand([
      "serve",
      "--grpc-preshared-key",
      PRESHARED_KEY,
      "--datastore-engine",
      "memory",
      "--http-enabled",
      "--skip-release-check",
      "--telemetry-endpoint=",
    ])
    .withExposedPorts(HTTP_PORT)
    .withWaitStrategy(Wait.forHttp("/healthz", HTTP_PORT))
    .start();
  return {
    container,
    endpoint: {
      url: `http://${container.getHost()}:${container.getMappedPort(HTTP_PORT)}`,
      presharedKey: PRESHARED_KEY,
    },
  };
}
