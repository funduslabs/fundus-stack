import type { IAssociatedData } from "@fundusstack/server-sdk/secrets";

/**
 * What the encrypted signing secrets of a subscription (current and
 * previous) are bound to: its tenant and its row, so a ciphertext does not
 * decrypt in another tenant or for another subscription.
 *
 * @param tenantId - The tenant that owns the subscription.
 * @param subscriptionId - The subscription, the id of the row.
 * @returns The associated data of the encryption.
 */
export function webhookSecretBindingOf(tenantId: string, subscriptionId: string): IAssociatedData {
  return { tenantId, record: "webhooks_subscription", id: subscriptionId };
}
