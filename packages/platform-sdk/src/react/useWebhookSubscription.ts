import type { UseQueryResult } from "@tanstack/react-query";
import type { VersionedWebhookSubscription } from "../interfaces/VersionedWebhookSubscription.ts";
import { usePlatformItem } from "./usePlatformItem.ts";

/**
 * One webhook subscription with its `etag` (`GET /webhook/subscriptions/{id}`).
 * Waits while the id is `undefined`.
 */
export function useWebhookSubscription(id: string | undefined): UseQueryResult<VersionedWebhookSubscription> {
  return usePlatformItem({
    key: ["webhookSubscriptions", "get"],
    id,
    read: (client, itemId, options) => client.webhookSubscriptions.get(itemId, options),
  });
}
