import type { InfiniteData, UseInfiniteQueryResult } from "@tanstack/react-query";
import type { CustomerService } from "../interfaces/CustomerService.ts";
import type { CustomerServiceFilter } from "../interfaces/CustomerServiceFilter.ts";
import type { PlatformPage } from "../interfaces/PlatformPage.ts";
import type { ISortedListSelection } from "@fundusstack/api-client";
import { usePlatformList } from "./usePlatformList.ts";

/**
 * The customer services of the organisation, page by page (`GET /organization/customer-services`).
 *
 * @param input The filter, sort and page size of the list.
 * @returns The infinite query: one page per request, `fetchNextPage()` reads the next.
 */
export function useCustomerServices(
  input?: ISortedListSelection<CustomerServiceFilter>,
): UseInfiniteQueryResult<InfiniteData<PlatformPage<CustomerService>, string | undefined>> {
  return usePlatformList({
    key: ["customerServices", "list"],
    input: input ?? {},
    readPage: (client, pageInput) => client.customerServices.page(pageInput),
  });
}
