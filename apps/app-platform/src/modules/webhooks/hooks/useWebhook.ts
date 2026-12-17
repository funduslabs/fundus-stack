import type { VersionedWebhookSubscription } from "@fundusstack/platform-sdk";
import { useWebhookSubscription } from "@fundusstack/platform-sdk/react";
import type { UseQueryResult } from "@tanstack/react-query";

/**
 * One webhook subscription with its ETag (`GET /webhook/subscriptions/{id}`).
 *
 * @param subscriptionId The id of the subscription.
 * @returns The query of the subscription.
 */
export function useWebhook(subscriptionId: string): UseQueryResult<VersionedWebhookSubscription> {
  return useWebhookSubscription(subscriptionId);
}
