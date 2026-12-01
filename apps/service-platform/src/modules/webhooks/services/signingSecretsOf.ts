import { decryptSecret } from "../../../shared/crypto/index.ts";
import type { ApplicationContext } from "../../../shared/interfaces/ApplicationContext.ts";
import type { WebhookSubscription } from "../interfaces/WebhookSubscription.ts";

/**
 * The plain secrets a delivery is signed with: the current one, and the
 * one replaced by the last rotation while it still signs.
 */
export function signingSecretsOf(context: ApplicationContext, subscription: WebhookSubscription): string[] {
  const key = context.config.webhooks.encryptionKey;
  const secrets = [decryptSecret({ key, value: subscription.secret })];
  const { previousSecret, previousSecretExpiresAt } = subscription;
  if (previousSecret !== null && previousSecretExpiresAt !== null && previousSecretExpiresAt > new Date()) {
    secrets.push(decryptSecret({ key, value: previousSecret }));
  }
  return secrets;
}
