import { createServer } from "node:http";
import { closeServer } from "./closeServer.ts";
import type { WebhookDelivery } from "./interfaces/WebhookDelivery.ts";
import type { WebhookReceiver } from "./interfaces/WebhookReceiver.ts";
import { listen } from "./listen.ts";
import { readIncomingRequest } from "./readIncomingRequest.ts";

/** Status the receiver answers with until `respondWith` changes it. */
const DEFAULT_STATUS = 204;

/**
 * Starts the webhook receiver: an HTTP server on 127.0.0.1 that records
 * every request as a delivery and answers with the configured status.
 * Signatures are checked by the steps with `verifyWebhookSignature`, which
 * know the subscription's secret.
 */
export async function startWebhookReceiver(): Promise<WebhookReceiver> {
  let recorded: WebhookDelivery[] = [];
  let status = DEFAULT_STATUS;
  const server = createServer(async (request, response) => {
    const received = await readIncomingRequest(request);
    recorded.push({
      path: received.path,
      headers: received.headers,
      body: received.body ?? "",
      receivedAt: Date.now(),
    });
    response.writeHead(status).end();
  });
  const url = await listen(server);
  return {
    url,
    deliveries: () => recorded,
    respondWith: (next) => {
      status = next;
    },
    clear: () => {
      recorded = [];
      status = DEFAULT_STATUS;
    },
    stop: () => closeServer(server),
  };
}
