/**
 * The subscription a signing secret is created for.
 */
export interface SubscriptionSecretInput {
  /** The tenant of the subscription, whose data key encrypts the secret. */
  readonly tenantId: string;
  /** Id of the subscription. */
  readonly subscriptionId: string;
}
