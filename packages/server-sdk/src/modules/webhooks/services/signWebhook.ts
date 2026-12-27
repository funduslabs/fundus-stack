import { createHmac } from "node:crypto";
import type { ISignWebhookArgs } from "../interfaces/ISignWebhookArgs.ts";

/**
 * The `webhook-signature` header of Standard Webhooks: `v1,` and the
 * base64 HMAC-SHA256 of `<id>.<timestamp>.<body>`, keyed with the bytes of
 * the secret after `whsec_`.
 *
 * @param input - The delivery id, the timestamp in seconds, the body and the signing secret.
 * @returns The value of the `webhook-signature` header.
 */
export function signWebhook(input: ISignWebhookArgs): string {
  const key = Buffer.from(input.secret.replace(/^whsec_/u, ""), "base64");
  const signature = createHmac("sha256", key)
    .update(`${input.id}.${input.timestamp}.${input.body}`)
    .digest("base64");
  return `v1,${signature}`;
}
