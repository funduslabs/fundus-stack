import type { IAssociatedData } from "@fundusstack/secrets";

/**
 * What the encrypted signing secrets of a subscription (current and
 * previous) are bound to: its tenant and its row, so a ciphertext does not
 * decrypt in another tenant or for another subscription.
 */
export function webhookSecretBindingOf(tenantId: string, subscriptionId: string): IAssociatedData {
  return { tenantId, record: "webhooks_subscription", id: subscriptionId };
}
