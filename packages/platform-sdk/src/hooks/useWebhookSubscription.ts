import type { UseQueryResult } from "@tanstack/react-query";
import type { IVersionedWebhookSubscription } from "../interfaces/IVersionedWebhookSubscription.ts";
import { usePlatformItem } from "./usePlatformItem.ts";

/**
 * One webhook subscription with its `etag` (`GET /webhook-subscriptions/{id}`).
 * Waits while the id is `undefined`.
 *
 * @param id The id of the resource; the query waits while it is `undefined`.
 * @returns The query of the resource.
 */
export function useWebhookSubscription(
  id: string | undefined,
): UseQueryResult<IVersionedWebhookSubscription> {
  return usePlatformItem({
    key: ["webhookSubscriptions", "get"],
    id,
    read: (client, itemId, options) => client.webhookSubscriptions.get(itemId, options),
  });
}
