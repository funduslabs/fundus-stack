import type { InfiniteData, UseInfiniteQueryResult } from "@tanstack/react-query";
import type { IPlatformPage } from "../interfaces/IPlatformPage.ts";
import type { ISortedListSelection } from "../../api/interfaces/ISortedListSelection.ts";
import type { IWebhookSubscription } from "../interfaces/IWebhookSubscription.ts";
import type { IWebhookSubscriptionFilter } from "../interfaces/IWebhookSubscriptionFilter.ts";
import { usePlatformList } from "./usePlatformList.ts";

/**
 * The webhook subscriptions of the organisation, page by page (`GET /webhook-subscriptions`).
 *
 * @param input The filter, sort and page size of the list.
 * @returns The infinite query: one page per request, `fetchNextPage()` reads the next.
 */
export function useWebhookSubscriptions(
  input?: ISortedListSelection<IWebhookSubscriptionFilter>,
): UseInfiniteQueryResult<InfiniteData<IPlatformPage<IWebhookSubscription>, string | undefined>> {
  return usePlatformList({
    key: ["webhookSubscriptions", "list"],
    input: input ?? {},
    readPage: (client, pageInput) => client.webhookSubscriptions.page(pageInput),
  });
}
