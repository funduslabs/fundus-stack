import { createHmac } from "node:crypto";
import type { ISignWebhookArgs } from "../interfaces/ISignWebhookArgs.ts";

/**
 * The `webhook-signature` header of Standard Webhooks: `v1,` and the
 * base64 HMAC-SHA256 of `<id>.<timestamp>.<body>`, keyed with the bytes of
 * the secret after `whsec_`. Written here rather than taken from
 * `@fundusstack/server-sdk/events`, whose tests use this package.
 *
 * @param input - The webhook's ID, timestamp and body, and the `whsec_` secret to sign with.
 * @returns The header's value, `v1,<base64 signature>`.
 */
export function signWebhook(input: ISignWebhookArgs): string {
  const key = Buffer.from(input.secret.replace(/^whsec_/u, ""), "base64");
  return `v1,${createHmac("sha256", key).update(`${input.id}.${input.timestamp}.${input.body}`).digest("base64")}`;
}
