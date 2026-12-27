import { createHmac, timingSafeEqual } from "node:crypto";
import type { SignedDeliveryInput } from "./interfaces/SignedDeliveryInput.ts";

/** Allowed clock difference of `webhook-timestamp`, in seconds. */
const TOLERANCE_SECONDS = 300;

/**
 * Whether a delivery carries a Standard Webhooks signature of the secret
 * with a timestamp within the tolerance, as a product's receiver checks it
 * (with `verifyWebhookSignature` of `@fundusstack/server-sdk/webhooks`, which
 * this package cannot depend on: its tests use this package).
 */
export function isSignedDelivery(input: SignedDeliveryInput): boolean {
  const id = input.headers["webhook-id"];
  const timestamp = input.headers["webhook-timestamp"];
  const signatures = input.headers["webhook-signature"];
  if (id === undefined || timestamp === undefined || signatures === undefined) return false;
  if (!(Math.abs(Date.now() / 1000 - Number(timestamp)) <= TOLERANCE_SECONDS)) return false;
  const key = Buffer.from(input.secret.replace(/^whsec_/u, ""), "base64");
  const expected = createHmac("sha256", key).update(`${id}.${timestamp}.${input.body}`).digest();
  return signatures
    .split(" ")
    .filter((entry) => entry.startsWith("v1,"))
    .map((entry) => Buffer.from(entry.slice(3), "base64"))
    .some((signature) => signature.length === expected.length && timingSafeEqual(signature, expected));
}
