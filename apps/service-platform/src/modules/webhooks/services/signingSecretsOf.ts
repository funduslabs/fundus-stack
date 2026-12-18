import { decryptSecret } from "../../../services/decryptSecret.ts";
import type { ApplicationContext } from "../../../interfaces/ApplicationContext.ts";
import type { WebhookSubscription } from "../interfaces/WebhookSubscription.ts";
import { webhookSecretBindingOf } from "./webhookSecretBindingOf.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * The plain secrets a delivery is signed with: the current one, and the
 * one replaced by the last rotation while it still signs.
 */
export async function signingSecretsOf(
  context: ApplicationContext,
  subscription: WebhookSubscription,
): Promise<string[]> {
  const keyRing = await context.dataKeys.keyRingOf(subscription.tenantId);
  const associatedData = webhookSecretBindingOf(subscription.tenantId, subscription.id);
  const secrets = [
    orThrowHttpError(decryptSecret({ keyRing, ciphertext: subscription.secret, associatedData })),
  ];
  const { previousSecret, previousSecretExpiresAt } = subscription;
  if (previousSecret !== null && previousSecretExpiresAt !== null && previousSecretExpiresAt > new Date()) {
    secrets.push(orThrowHttpError(decryptSecret({ keyRing, ciphertext: previousSecret, associatedData })));
  }
  return secrets;
}
