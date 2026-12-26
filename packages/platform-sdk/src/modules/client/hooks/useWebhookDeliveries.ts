import type { InfiniteData, UseInfiniteQueryResult } from "@tanstack/react-query";
import type { IPlatformPage } from "../interfaces/IPlatformPage.ts";
import type { ISortedListSelection } from "../../api/interfaces/ISortedListSelection.ts";
import type { IWebhookDelivery } from "../interfaces/IWebhookDelivery.ts";
import type { IWebhookDeliveryFilter } from "../interfaces/IWebhookDeliveryFilter.ts";
import { usePlatformList } from "./usePlatformList.ts";

/**
 * The delivery log of the organisation's webhooks, newest first, page by page (`GET /webhook-deliveries`).
 *
 * @param input The filter, sort and page size of the list.
 * @returns The infinite query: one page per request, `fetchNextPage()` reads the next.
 */
export function useWebhookDeliveries(
  input?: ISortedListSelection<IWebhookDeliveryFilter>,
): UseInfiniteQueryResult<InfiniteData<IPlatformPage<IWebhookDelivery>, string | undefined>> {
  return usePlatformList({
    key: ["webhookDeliveries", "list"],
    input: input ?? {},
    readPage: (client, pageInput) => client.webhookDeliveries.page(pageInput),
  });
}
