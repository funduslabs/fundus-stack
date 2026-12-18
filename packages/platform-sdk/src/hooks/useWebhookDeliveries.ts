import type { InfiniteData, UseInfiniteQueryResult } from "@tanstack/react-query";
import type { PlatformPage } from "../interfaces/PlatformPage.ts";
import type { ISortedListSelection } from "@fundusstack/api-client";
import type { WebhookDelivery } from "../interfaces/WebhookDelivery.ts";
import type { WebhookDeliveryFilter } from "../interfaces/WebhookDeliveryFilter.ts";
import { usePlatformList } from "./usePlatformList.ts";

/**
 * The delivery log of the organisation's webhooks, newest first, page by page (`GET /webhook-deliveries`).
 *
 * @param input The filter, sort and page size of the list.
 * @returns The infinite query: one page per request, `fetchNextPage()` reads the next.
 */
export function useWebhookDeliveries(
  input?: ISortedListSelection<WebhookDeliveryFilter>,
): UseInfiniteQueryResult<InfiniteData<PlatformPage<WebhookDelivery>, string | undefined>> {
  return usePlatformList({
    key: ["webhookDeliveries", "list"],
    input: input ?? {},
    readPage: (client, pageInput) => client.webhookDeliveries.page(pageInput),
  });
}
