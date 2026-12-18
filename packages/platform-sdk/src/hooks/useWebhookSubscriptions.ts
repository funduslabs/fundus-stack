import type { InfiniteData, UseInfiniteQueryResult } from "@tanstack/react-query";
import type { PlatformPage } from "../interfaces/PlatformPage.ts";
import type { ISortedListSelection } from "@fundusstack/api-client";
import type { WebhookSubscription } from "../interfaces/WebhookSubscription.ts";
import type { WebhookSubscriptionFilter } from "../interfaces/WebhookSubscriptionFilter.ts";
import { usePlatformList } from "./usePlatformList.ts";

/**
 * The webhook subscriptions of the organisation, page by page (`GET /webhook-subscriptions`).
 *
 * @param input The filter, sort and page size of the list.
 * @returns The infinite query: one page per request, `fetchNextPage()` reads the next.
 */
export function useWebhookSubscriptions(
  input?: ISortedListSelection<WebhookSubscriptionFilter>,
): UseInfiniteQueryResult<InfiniteData<PlatformPage<WebhookSubscription>, string | undefined>> {
  return usePlatformList({
    key: ["webhookSubscriptions", "list"],
    input: input ?? {},
    readPage: (client, pageInput) => client.webhookSubscriptions.page(pageInput),
  });
}
