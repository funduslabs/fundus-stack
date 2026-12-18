import { containerImages, findFreePort } from "@fundusstack/testing";
import { fileURLToPath } from "node:url";
import { GenericContainer, type StartedNetwork, Wait } from "testcontainers";
import type { WebhookDelivery } from "../interfaces/WebhookDelivery.ts";
import type { WebhookReceiver } from "../interfaces/WebhookReceiver.ts";
import { hostOf } from "../service/hostOf.ts";

/** The receiver's server, which the container runs. */
const SCRIPT = fileURLToPath(new URL("../../containers/webhookReceiver.mjs", import.meta.url));

/** Port of the receiver in the container, which the platform's deliveries reach. */
const PORT = 8080;

/** Port of the receiver's control API in the container, published for the test. */
const CONTROL_PORT = 8081;

/** Name of the receiver on the run's network. */
const NAME = "webhook-receiver";

/**
 * Starts the webhook receiver (`test/containers/webhookReceiver.mjs`) as a
 * container on the run's network (policy 06 § 6.3 (9)): the platform
 * delivers to it at its name there, which the way out of the gateway reaches
 * as a customer's network. The deliveries arrive in the test with the
 * container's log, so they can be read at once; the answers are set over
 * its control API. Signatures are checked by the steps with
 * `verifyWebhookSignature`, which know the subscription's secret.
 */
export async function startWebhookReceiver(network: StartedNetwork): Promise<WebhookReceiver> {
  let recorded: WebhookDelivery[] = [];
  let pending = "";
  const controlPort = await findFreePort();
  const container = await new GenericContainer(containerImages.node)
    .withNetwork(network)
    .withNetworkAliases(hostOf(NAME))
    .withCopyFilesToContainer([{ source: SCRIPT, target: "/app/webhookReceiver.mjs", mode: 0o644 }])
    .withEnvironment({ PORT: String(PORT), CONTROL_PORT: String(CONTROL_PORT) })
    .withCommand(["node", "/app/webhookReceiver.mjs"])
    .withExposedPorts({ container: CONTROL_PORT, host: controlPort })
    .withLogConsumer((stream) => {
      stream.on("data", (chunk: Buffer | string) => {
        const lines = `${pending}${chunk.toString()}`.split("\n");
        pending = lines.pop() ?? "";
        for (const line of lines.filter((candidate) => candidate.startsWith('{"delivery"'))) {
          const { delivery } = JSON.parse(line) as { delivery: Omit<WebhookDelivery, "receivedAt"> };
          recorded.push({ ...delivery, receivedAt: Date.now() });
        }
      });
    })
    .withWaitStrategy(Wait.forLogMessage("listening"))
    .start();
  const control = async (path: string, body: Readonly<Record<string, unknown>> = {}): Promise<void> => {
    const answer = await fetch(`http://127.0.0.1:${controlPort}${path}`, {
      method: "POST",
      body: JSON.stringify(body),
    });
    if (answer.status !== 204) throw new Error(`The webhook receiver refused ${path}: ${answer.status}`);
  };
  return {
    url: `http://${hostOf(NAME)}:${PORT}`,
    deliveries: () => recorded,
    respondWith: (status) => control("/respond", { status }),
    respondAt: (path, status) => control("/respond-at", { path, status }),
    holdAt: (path) => control("/hold", { path }),
    answerHeld: (path, status) => control("/answer-held", { path, status }),
    clear: async () => {
      recorded = [];
      await control("/clear");
    },
    stop: async () => {
      await container.stop();
    },
  };
}
