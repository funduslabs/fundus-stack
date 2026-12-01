import type { InfiniteData, UseInfiniteQueryResult } from "@tanstack/react-query";
import type { ServiceAccount } from "../interfaces/ServiceAccount.ts";
import type { ServiceAccountFilter } from "../interfaces/ServiceAccountFilter.ts";
import type { SortedListInput } from "../interfaces/SortedListInput.ts";
import type { PlatformPage } from "../interfaces/PlatformPage.ts";
import { usePlatformList } from "./usePlatformList.ts";

/** The service accounts of the organisation, page by page (`GET /organization/service-accounts`). */
export function useServiceAccounts(
  input?: SortedListInput<ServiceAccountFilter>,
): UseInfiniteQueryResult<InfiniteData<PlatformPage<ServiceAccount>, string | undefined>> {
  return usePlatformList({
    key: ["serviceAccounts", "list"],
    input,
    readPage: (client, pageInput) => client.serviceAccounts.page(pageInput),
  });
}
