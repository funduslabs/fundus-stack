import { createHmac } from "node:crypto";
import type { WebhookSignatureInput } from "../interfaces/WebhookSignatureInput.ts";

/**
 * The `webhook-signature` header of Standard Webhooks: `v1,` and the
 * base64 HMAC-SHA256 of `<id>.<timestamp>.<body>`, keyed with the bytes of
 * the secret after `whsec_`. Written here rather than taken from
 * `@fundusstack/events-server`, whose tests use this package.
 */
export function signWebhook(input: WebhookSignatureInput): string {
  const key = Buffer.from(input.secret.replace(/^whsec_/u, ""), "base64");
  return `v1,${createHmac("sha256", key).update(`${input.id}.${input.timestamp}.${input.body}`).digest("base64")}`;
}
