import type { InfiniteData, UseInfiniteQueryResult } from "@tanstack/react-query";
import type { CustomerService } from "../interfaces/CustomerService.ts";
import type { CustomerServiceFilter } from "../interfaces/CustomerServiceFilter.ts";
import type { PlatformPage } from "../interfaces/PlatformPage.ts";
import type { SortedListInput } from "@fundusstack/api-client";
import { usePlatformList } from "./usePlatformList.ts";

/** The customer services of the organisation, page by page (`GET /organization/customer-services`). */
export function useCustomerServices(
  input?: SortedListInput<CustomerServiceFilter>,
): UseInfiniteQueryResult<InfiniteData<PlatformPage<CustomerService>, string | undefined>> {
  return usePlatformList({
    key: ["customerServices", "list"],
    input,
    readPage: (client, pageInput) => client.customerServices.page(pageInput),
  });
}
