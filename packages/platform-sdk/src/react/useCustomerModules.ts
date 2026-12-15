import type { InfiniteData, UseInfiniteQueryResult } from "@tanstack/react-query";
import type { CustomerModule } from "../interfaces/CustomerModule.ts";
import type { CustomerModuleFilter } from "../interfaces/CustomerModuleFilter.ts";
import type { PlatformPage } from "../interfaces/PlatformPage.ts";
import type { SortedListInput } from "@fundusstack/api-client";
import { usePlatformList } from "./usePlatformList.ts";

/** The customer modules of the organisation, page by page (`GET /organization/customer-modules`). */
export function useCustomerModules(
  input?: SortedListInput<CustomerModuleFilter>,
): UseInfiniteQueryResult<InfiniteData<PlatformPage<CustomerModule>, string | undefined>> {
  return usePlatformList({
    key: ["customerModules", "list"],
    input,
    readPage: (client, pageInput) => client.customerModules.page(pageInput),
  });
}
