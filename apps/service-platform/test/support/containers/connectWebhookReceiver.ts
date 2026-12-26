import { followContainerLines } from "@fundusstack/testing-sdk/environment";
import type { SharedInfrastructure } from "../interfaces/SharedInfrastructure.ts";
import type { WebhookDelivery } from "../interfaces/WebhookDelivery.ts";
import type { WebhookReceiver } from "../interfaces/WebhookReceiver.ts";

/**
 * The run's webhook receiver as one worker uses it: the deliveries arrive
 * with the container's log from now on, so they can be read at once (each
 * scenario reads those below its own path), and the answers are set over
 * its control API for a scenario's paths. Signatures are checked by the
 * steps with `verifyWebhookSignature`, which know the subscription's secret.
 */
export async function connectWebhookReceiver(
  shared: SharedInfrastructure["webhookReceiver"],
): Promise<WebhookReceiver> {
  const recorded: WebhookDelivery[] = [];
  const stop = await followContainerLines({
    containerId: shared.containerId,
    onLine: (line) => {
      if (!line.startsWith('{"delivery"')) return;
      const { delivery } = JSON.parse(line) as { delivery: Omit<WebhookDelivery, "receivedAt"> };
      recorded.push({ ...delivery, receivedAt: Date.now() });
    },
  });
  const control = async (path: string, body: Readonly<Record<string, unknown>>): Promise<void> => {
    const answer = await fetch(`http://127.0.0.1:${shared.controlPort}${path}`, {
      method: "POST",
      body: JSON.stringify(body),
    });
    if (answer.status !== 204) throw new Error(`The webhook receiver refused ${path}: ${answer.status}`);
  };
  return {
    url: shared.url,
    internalUrl: shared.internalUrl,
    deliveries: () => recorded,
    respondWith: (prefix, status, headers) =>
      control("/respond", { prefix, status, ...(headers === undefined ? {} : { headers }) }),
    respondAt: (path, status) => control("/respond-at", { path, status }),
    holdAt: (path) => control("/hold", { path }),
    answerHeld: (path, status) => control("/answer-held", { path, status }),
    clear: (prefix) => control("/clear", { prefix }),
    stop: async () => {
      stop();
    },
  };
}
