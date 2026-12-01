import type { InfiniteData, UseInfiniteQueryResult } from "@tanstack/react-query";
import type { License } from "../interfaces/License.ts";
import type { LicenseFilter } from "../interfaces/LicenseFilter.ts";
import type { SortedListInput } from "../interfaces/SortedListInput.ts";
import type { PlatformPage } from "../interfaces/PlatformPage.ts";
import { usePlatformList } from "./usePlatformList.ts";

/** The product licenses of the organisation, page by page (`GET /organization/licenses`); `filter: { product: ["<slug>"] }` for one product. */
export function useLicenses(
  input?: SortedListInput<LicenseFilter>,
): UseInfiniteQueryResult<InfiniteData<PlatformPage<License>, string | undefined>> {
  return usePlatformList({
    key: ["licenses", "list"],
    input,
    readPage: (client, pageInput) => client.licenses.page(pageInput),
  });
}
