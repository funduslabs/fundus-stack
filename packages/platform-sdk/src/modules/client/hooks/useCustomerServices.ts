import type { InfiniteData, UseInfiniteQueryResult } from "@tanstack/react-query";
import type { ICustomerService } from "../interfaces/ICustomerService.ts";
import type { ICustomerServiceFilter } from "../interfaces/ICustomerServiceFilter.ts";
import type { IPlatformPage } from "../interfaces/IPlatformPage.ts";
import type { ISortedListSelection } from "../../api/interfaces/ISortedListSelection.ts";
import { usePlatformList } from "./usePlatformList.ts";

/**
 * The customer services of the organisation, page by page (`GET /organization/customer-services`).
 *
 * @param input The filter, sort and page size of the list.
 * @returns The infinite query: one page per request, `fetchNextPage()` reads the next.
 */
export function useCustomerServices(
  input?: ISortedListSelection<ICustomerServiceFilter>,
): UseInfiniteQueryResult<InfiniteData<IPlatformPage<ICustomerService>, string | undefined>> {
  return usePlatformList({
    key: ["customerServices", "list"],
    input: input ?? {},
    readPage: (client, pageInput) => client.customerServices.page(pageInput),
  });
}
