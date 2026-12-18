import type { IPlatformPage, IWebhookDelivery } from "@fundusstack/platform-sdk";
import { useWebhookDeliveries } from "@fundusstack/platform-sdk/react";
import type { InfiniteData, UseInfiniteQueryResult } from "@tanstack/react-query";

/**
 * The delivery log of one subscription, newest first, page by page
 * (`GET /webhook-deliveries?filter[subscription]=…`).
 *
 * @param subscriptionId The id of the subscription.
 * @returns The infinite query: one page per request, `fetchNextPage()` reads the next.
 */
export function useDeliveries(
  subscriptionId: string,
): UseInfiniteQueryResult<InfiniteData<IPlatformPage<IWebhookDelivery>, string | undefined>> {
  return useWebhookDeliveries({ filter: { subscription: [subscriptionId] } });
}
