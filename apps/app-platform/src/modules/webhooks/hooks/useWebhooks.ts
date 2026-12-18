import type { IPlatformPage, IWebhookSubscription } from "@fundusstack/platform-sdk";
import { useWebhookSubscriptions } from "@fundusstack/platform-sdk/react";
import type { InfiniteData, UseInfiniteQueryResult } from "@tanstack/react-query";

/**
 * The organization's webhook subscriptions, page by page (`GET /webhook-subscriptions`).
 *
 * @returns The infinite query: one page per request, `fetchNextPage()` reads the next.
 */
export function useWebhooks(): UseInfiniteQueryResult<
  InfiniteData<IPlatformPage<IWebhookSubscription>, string | undefined>
> {
  return useWebhookSubscriptions();
}
