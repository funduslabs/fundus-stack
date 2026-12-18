import { createServer, type ServerResponse } from "node:http";
import { closeServer } from "./closeServer.ts";
import type { WebhookDelivery } from "./interfaces/WebhookDelivery.ts";
import type { WebhookReceiver } from "./interfaces/WebhookReceiver.ts";
import { listen } from "./listen.ts";
import { privateAddressOfHost } from "../support/wayOut/privateAddressOfHost.ts";
import { readIncomingRequest } from "./readIncomingRequest.ts";

/** Status the receiver answers with until `respondWith` changes it. */
const DEFAULT_STATUS = 204;

/**
 * Starts the webhook receiver: an HTTP server on a private address of this
 * machine, which the way out of the gateway reaches as it reaches a
 * customer's network (it never reaches loopback), that records
 * every request as a delivery and answers with the configured status (one
 * set for its path, else the general one), or, at a held path, once the
 * held requests are answered.
 * Signatures are checked by the steps with `verifyWebhookSignature`, which
 * know the subscription's secret.
 */
export async function startWebhookReceiver(): Promise<WebhookReceiver> {
  let recorded: WebhookDelivery[] = [];
  let status = DEFAULT_STATUS;
  let statusByPath = new Map<string, number>();
  let heldByPath = new Map<string, ServerResponse[]>();
  const answerHeld = (path: string, held: number): void => {
    for (const response of heldByPath.get(path) ?? []) response.writeHead(held).end();
    heldByPath.delete(path);
  };
  const server = createServer(async (request, response) => {
    const received = await readIncomingRequest(request);
    recorded.push({
      path: received.path,
      headers: received.headers,
      body: received.body ?? "",
      receivedAt: Date.now(),
    });
    const held = heldByPath.get(received.path);
    if (held === undefined) response.writeHead(statusByPath.get(received.path) ?? status).end();
    else held.push(response);
  });
  const url = await listen(server, privateAddressOfHost());
  return {
    url,
    deliveries: () => recorded,
    respondWith: (next) => {
      status = next;
    },
    respondAt: (path, next) => {
      statusByPath.set(path, next);
    },
    holdAt: (path) => {
      heldByPath.set(path, heldByPath.get(path) ?? []);
    },
    answerHeld,
    clear: () => {
      for (const path of heldByPath.keys()) answerHeld(path, DEFAULT_STATUS);
      heldByPath = new Map();
      recorded = [];
      status = DEFAULT_STATUS;
      statusByPath = new Map();
    },
    stop: () => closeServer(server),
  };
}
