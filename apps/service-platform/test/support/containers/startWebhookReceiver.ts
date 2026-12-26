import { CONTAINER_IMAGES, findFreePort } from "@fundusstack/testing-sdk/environment";
import { fileURLToPath } from "node:url";
import { GenericContainer, type StartedNetwork, type StartedTestContainer, Wait } from "testcontainers";
import type { SharedInfrastructure } from "../interfaces/SharedInfrastructure.ts";

/** The receiver's server, which the container runs. */
const SCRIPT = fileURLToPath(new URL("../../containers/webhookReceiver.mjs", import.meta.url));

/** Port of the receiver in the container, which the platform's deliveries reach. */
const PORT = 8080;

/** Port of the receiver's control API in the container, published for the test. */
const CONTROL_PORT = 8081;

/** Name of the receiver on the run's network. */
const NAME = "webhook-receiver.test.internal";

/**
 * A second name without a dot, which the platform counts as inside the
 * installation, so the stand-in mail service may be reached over plain HTTP.
 */
const INTERNAL_NAME = "webhook-receiver";

/**
 * Starts the webhook receiver of a run (`test/containers/webhookReceiver.mjs`)
 * as a container on the run's network (policy 06 § 6.3 (9)), which every
 * worker uses (`connectWebhookReceiver`): the platforms deliver to it at its
 * name there, which the way out of the gateway reaches as a customer's
 * network.
 */
export async function startWebhookReceiver(
  network: StartedNetwork,
): Promise<SharedInfrastructure["webhookReceiver"] & { readonly container: StartedTestContainer }> {
  const controlPort = await findFreePort();
  const container = await new GenericContainer(CONTAINER_IMAGES.node)
    .withNetwork(network)
    .withNetworkAliases(NAME, INTERNAL_NAME)
    .withCopyFilesToContainer([{ source: SCRIPT, target: "/app/webhookReceiver.mjs", mode: 0o644 }])
    .withEnvironment({ PORT: String(PORT), CONTROL_PORT: String(CONTROL_PORT) })
    .withCommand(["node", "/app/webhookReceiver.mjs"])
    .withExposedPorts({ container: CONTROL_PORT, host: controlPort })
    .withWaitStrategy(Wait.forLogMessage("listening"))
    .start();
  return {
    container,
    containerId: container.getId(),
    controlPort,
    url: `http://${NAME}:${PORT}`,
    internalUrl: `http://${INTERNAL_NAME}:${PORT}`,
  };
}
