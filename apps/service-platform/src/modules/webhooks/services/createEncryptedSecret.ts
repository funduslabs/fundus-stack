import { createWebhookSecret } from "@fundusstack/events-server";
import { keyRingOf } from "../../../services/keyRingOf.ts";
import { type IResult, ok } from "@fundusstack/core";
import type { RequestError } from "@fundusstack/server";
import type { ApplicationContext } from "../../../interfaces/ApplicationContext.ts";
import { encryptSecret } from "../../../services/encryptSecret.ts";
import type { SubscriptionSecretInput } from "../interfaces/SubscriptionSecretInput.ts";
import { webhookSecretBindingOf } from "./webhookSecretBindingOf.ts";

/**
 * A new signing secret of a subscription, plain and encrypted with the
 * tenant's data key, bound to the subscription (`webhookSecretBindingOf`).
 *
 * @param context - The application.
 * @param input - The tenant and the subscription.
 * @returns The plain secret, shown once, and its ciphertext, or why it could not be encrypted.
 */
export async function createEncryptedSecret(
  context: ApplicationContext,
  input: SubscriptionSecretInput,
): Promise<IResult<{ secret: string; encrypted: string }, RequestError>> {
  const secret = createWebhookSecret();
  const ring = await keyRingOf(context, input.tenantId);
  if (!ring.isOk) return ring;
  const keyRing = ring.value;
  const encrypted = encryptSecret({
    keyRing,
    plaintext: secret,
    associatedData: webhookSecretBindingOf(input.tenantId, input.subscriptionId),
  });
  return encrypted.isOk ? ok({ secret, encrypted: encrypted.value }) : encrypted;
}
