import { randomBytes } from "node:crypto";
import type { IError, IResult } from "@fundusstack/platform-sdk/core";
import type { IHttpExchange } from "../interfaces/IHttpExchange.ts";
import { requireOption } from "./requireOption.ts";
import { sendContractRequest } from "./sendContractRequest.ts";
import type { IPostWebhookDeliveryArgs } from "../interfaces/IPostWebhookDeliveryArgs.ts";
import { signWebhook } from "./signWebhook.ts";

/** How far a stale delivery's timestamp lies in the past, in seconds: beyond the 5-minute tolerance. */
const STALE_SECONDS = 600;

/**
 * Posts a Standard Webhooks delivery to the service's webhook endpoint,
 * signed as the input says; fails without the `webhookEndpoint` option.
 *
 * @param input - The scenario's world, the contract steps' options, the delivery's id, body and timestamp, and how to sign it.
 * @returns The recorded exchange, or `invalid_config` or `not_found` when the request cannot be sent.
 */
export async function postWebhookDelivery(
  input: IPostWebhookDeliveryArgs,
): Promise<IResult<IHttpExchange, IError<"invalid_config" | "not_found">>> {
  const { world, options } = input;
  const option = requireOption(options.webhookEndpoint, "webhookEndpoint");
  if (!option.isOk) return option;
  const endpoint = option.value(world);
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
