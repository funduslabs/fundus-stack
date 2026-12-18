import type { InfiniteData, UseInfiniteQueryResult } from "@tanstack/react-query";
import type { CustomerModule } from "../interfaces/CustomerModule.ts";
import type { CustomerModuleFilter } from "../interfaces/CustomerModuleFilter.ts";
import type { PlatformPage } from "../interfaces/PlatformPage.ts";
import type { ISortedListSelection } from "@fundusstack/api-client";
import { usePlatformList } from "./usePlatformList.ts";

/**
 * The customer modules of the organisation, page by page (`GET /organization/customer-modules`).
 *
 * @param input The filter, sort and page size of the list.
 * @returns The infinite query: one page per request, `fetchNextPage()` reads the next.
 */
export function useCustomerModules(
  input?: ISortedListSelection<CustomerModuleFilter>,
): UseInfiniteQueryResult<InfiniteData<PlatformPage<CustomerModule>, string | undefined>> {
  return usePlatformList({
    key: ["customerModules", "list"],
    input: input ?? {},
    readPage: (client, pageInput) => client.customerModules.page(pageInput),
  });
}
