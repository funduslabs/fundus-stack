import type { ISortedListSelection } from "../../api/interfaces/ISortedListSelection.ts";
import type { InfiniteData, UseInfiniteQueryResult } from "@tanstack/react-query";
import type { IServiceAccount } from "../interfaces/IServiceAccount.ts";
import type { IServiceAccountFilter } from "../interfaces/IServiceAccountFilter.ts";
import type { IPlatformPage } from "../interfaces/IPlatformPage.ts";
import { usePlatformList } from "./usePlatformList.ts";

/**
 * The service accounts of the organisation, page by page (`GET /organization/service-accounts`).
 *
 * @param input The filter, sort and page size of the list.
 * @returns The infinite query: one page per request, `fetchNextPage()` reads the next.
 */
export function useServiceAccounts(
  input?: ISortedListSelection<IServiceAccountFilter>,
): UseInfiniteQueryResult<InfiniteData<IPlatformPage<IServiceAccount>, string | undefined>> {
  return usePlatformList({
    key: ["serviceAccounts", "list"],
    input: input ?? {},
    readPage: (client, pageInput) => client.serviceAccounts.page(pageInput),
  });
}
