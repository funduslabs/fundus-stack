import type { InfiniteData, UseInfiniteQueryResult } from "@tanstack/react-query";
import type { PlatformPage } from "../interfaces/PlatformPage.ts";
import type { SortedListInput } from "@fundusstack/api-client";
import type { WebhookDelivery } from "../interfaces/WebhookDelivery.ts";
import type { WebhookDeliveryFilter } from "../interfaces/WebhookDeliveryFilter.ts";
import { usePlatformList } from "./usePlatformList.ts";

/** The delivery log of the organisation's webhooks, newest first, page by page (`GET /webhook/deliveries`). */
export function useWebhookDeliveries(
  input?: SortedListInput<WebhookDeliveryFilter>,
): UseInfiniteQueryResult<InfiniteData<PlatformPage<WebhookDelivery>, string | undefined>> {
  return usePlatformList({
    key: ["webhookDeliveries", "list"],
    input,
    readPage: (client, pageInput) => client.webhookDeliveries.page(pageInput),
  });
}
