import { randomBytes } from "node:crypto";
import type { HttpExchange } from "../../interfaces/HttpExchange.ts";
import { requireOption } from "../requireOption.ts";
import { sendContractRequest } from "../sendContractRequest.ts";
import type { WebhookDeliveryInput } from "./interfaces/WebhookDeliveryInput.ts";
import { signWebhook } from "./signWebhook.ts";

/** How far a stale delivery's timestamp lies in the past, in seconds: beyond the 5-minute tolerance. */
const STALE_SECONDS = 600;

/**
 * Posts a Standard Webhooks delivery to the service's webhook endpoint,
 * signed as the input says.
 */
export function postWebhookDelivery(input: WebhookDeliveryInput): Promise<HttpExchange> {
  const { world, options } = input;
  const endpoint = requireOption(options.webhookEndpoint, "webhookEndpoint")(world);
  const now = Math.floor(Date.now() / 1000);
  const timestamp = input.timestamp ?? (input.signature === "stale" ? now - STALE_SECONDS : now);
  const secret =
    input.signature === "other_secret" ? `whsec_${randomBytes(24).toString("base64")}` : endpoint.secret;
  const signature = signWebhook({ secret, id: input.id, timestamp, body: input.body });
  return sendContractRequest({
    world,
    options,
    method: "POST",
    host: endpoint.host ?? options.service(world).host,
    path: endpoint.path,
    headers: {
      "content-type": "application/json",
      "webhook-id": input.id,
      "webhook-timestamp": String(timestamp),
      ...(input.signature === "none" ? {} : { "webhook-signature": signature }),
    },
    body: input.body,
  });
}
