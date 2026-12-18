import { type IResult, ok } from "@fundusstack/core";
import { keyRingOf } from "../../../services/keyRingOf.ts";
import type { RequestError } from "@fundusstack/server";
import { decryptSecret } from "../../../services/decryptSecret.ts";
import type { ApplicationContext } from "../../../interfaces/ApplicationContext.ts";
import type { WebhookSubscription } from "../interfaces/WebhookSubscription.ts";
import { webhookSecretBindingOf } from "./webhookSecretBindingOf.ts";

/**
 * The plain secrets a delivery is signed with: the current one, and the
 * one replaced by the last rotation while it still signs.
 *
 * @param context - The application.
 * @param subscription - The subscription of the delivery.
 * @returns The plain secrets, or why one could not be decrypted.
 */
export async function signingSecretsOf(
  context: ApplicationContext,
  subscription: WebhookSubscription,
): Promise<IResult<string[], RequestError>> {
  const ring = await keyRingOf(context, subscription.tenantId);
  if (!ring.isOk) return ring;
  const keyRing = ring.value;
  const associatedData = webhookSecretBindingOf(subscription.tenantId, subscription.id);
  const current = decryptSecret({ keyRing, ciphertext: subscription.secret, associatedData });
  if (!current.isOk) return current;
  const { previousSecret, previousSecretExpiresAt } = subscription;
  if (previousSecret === null || previousSecretExpiresAt === null || previousSecretExpiresAt <= new Date()) {
    return ok([current.value]);
  }
  const previous = decryptSecret({ keyRing, ciphertext: previousSecret, associatedData });
  return previous.isOk ? ok([current.value, previous.value]) : previous;
}
