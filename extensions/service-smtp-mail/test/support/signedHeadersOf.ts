import { createHmac } from "node:crypto";

/**
 * The headers of Standard Webhooks with which the platform signs a request: `webhook-id`,
 * `webhook-timestamp` and `webhook-signature`, the HMAC-SHA256 of `<id>.<timestamp>.<body>` keyed with the
 * bytes of the secret after `whsec_`.
 *
 * @param input - The ID, the body, the secret and the time of signing (default now).
 * @returns The three headers.
 */
export function signedHeadersOf(input: {
  readonly id: string;
  readonly body: string;
  readonly secret: string;
  readonly signedAt?: Date;
}): Record<string, string> {
  const timestamp = Math.floor((input.signedAt ?? new Date()).getTime() / 1000);
  const key = Buffer.from(input.secret.replace(/^whsec_/u, ""), "base64");
  const signature = createHmac("sha256", key)
    .update(`${input.id}.${timestamp}.${input.body}`)
    .digest("base64");
  return {
    "webhook-id": input.id,
    "webhook-timestamp": String(timestamp),
    "webhook-signature": `v1,${signature}`,
  };
}
