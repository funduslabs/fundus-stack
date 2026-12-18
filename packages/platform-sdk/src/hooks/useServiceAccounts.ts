import type { ISortedListSelection } from "@fundusstack/api-client";
import type { InfiniteData, UseInfiniteQueryResult } from "@tanstack/react-query";
import type { ServiceAccount } from "../interfaces/ServiceAccount.ts";
import type { ServiceAccountFilter } from "../interfaces/ServiceAccountFilter.ts";
import type { PlatformPage } from "../interfaces/PlatformPage.ts";
import { usePlatformList } from "./usePlatformList.ts";

/**
 * The service accounts of the organisation, page by page (`GET /organization/service-accounts`).
 *
 * @param input The filter, sort and page size of the list.
 * @returns The infinite query: one page per request, `fetchNextPage()` reads the next.
 */
export function useServiceAccounts(
  input?: ISortedListSelection<ServiceAccountFilter>,
): UseInfiniteQueryResult<InfiniteData<PlatformPage<ServiceAccount>, string | undefined>> {
  return usePlatformList({
    key: ["serviceAccounts", "list"],
    input: input ?? {},
    readPage: (client, pageInput) => client.serviceAccounts.page(pageInput),
  });
}
