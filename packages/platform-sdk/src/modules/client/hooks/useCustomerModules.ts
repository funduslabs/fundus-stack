import type { InfiniteData, UseInfiniteQueryResult } from "@tanstack/react-query";
import type { ICustomerModule } from "../interfaces/ICustomerModule.ts";
import type { ICustomerModuleFilter } from "../interfaces/ICustomerModuleFilter.ts";
import type { IPlatformPage } from "../interfaces/IPlatformPage.ts";
import type { ISortedListSelection } from "../../api/interfaces/ISortedListSelection.ts";
import { usePlatformList } from "./usePlatformList.ts";

/**
 * The customer modules of the organisation, page by page (`GET /organization/customer-modules`).
 *
 * @param input The filter, sort and page size of the list.
 * @returns The infinite query: one page per request, `fetchNextPage()` reads the next.
 */
export function useCustomerModules(
  input?: ISortedListSelection<ICustomerModuleFilter>,
): UseInfiniteQueryResult<InfiniteData<IPlatformPage<ICustomerModule>, string | undefined>> {
  return usePlatformList({
    key: ["customerModules", "list"],
    input: input ?? {},
    readPage: (client, pageInput) => client.customerModules.page(pageInput),
  });
}
