import { createHmac, timingSafeEqual } from "node:crypto";
import type { IVerifyWebhookSignatureArgs } from "../interfaces/IVerifyWebhookSignatureArgs.ts";

/** Default allowed clock difference of `webhook-timestamp`, in seconds. */
const DEFAULT_TOLERANCE_SECONDS = 300;

/**
 * Checks a received delivery against the Standard Webhooks rules, the way
 * a subscriber does: `webhook-id`,
 * `webhook-timestamp` (within the tolerance) and at least one `v1,<base64>`
 * signature in `webhook-signature` that is the HMAC-SHA256 of
 * `<id>.<timestamp>.<body>` with the secret.
 *
 * @param input - The received headers and body, the signing secret and the tolerance for the timestamp.
 * @returns `true` when the delivery is authentic and recent, `false` otherwise.
 */
export function verifyWebhookSignature(input: IVerifyWebhookSignatureArgs): boolean {
  const { headers, body } = input;
  const id = headers["webhook-id"];
  const timestamp = headers["webhook-timestamp"];
  const signatures = headers["webhook-signature"];
  if (id === undefined || timestamp === undefined || signatures === undefined) return false;
  const age = Math.abs(Date.now() / 1000 - Number(timestamp));
  if (!(age <= (input.toleranceSeconds ?? DEFAULT_TOLERANCE_SECONDS))) return false;
  const key = Buffer.from(input.secret.replace(/^whsec_/, ""), "base64");
  const expected = createHmac("sha256", key).update(`${id}.${timestamp}.${body}`).digest();
  return signatures
    .split(" ")
    .filter((entry) => entry.startsWith("v1,"))
    .map((entry) => Buffer.from(entry.slice(3), "base64"))
    .some((signature) => signature.length === expected.length && timingSafeEqual(signature, expected));
}
