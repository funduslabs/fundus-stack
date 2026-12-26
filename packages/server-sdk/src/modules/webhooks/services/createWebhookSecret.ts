import { randomBytes } from "node:crypto";

/** Bytes of a signing secret. */
const SECRET_BYTES = 32;

/**
 * Creates the signing secret of a subscription in the Standard Webhooks
 * format, `whsec_<base64>`.
 *
 * @returns A new random secret of 32 bytes, prefixed with `whsec_`.
 */
export function createWebhookSecret(): string {
  return `whsec_${randomBytes(SECRET_BYTES).toString("base64")}`;
}
