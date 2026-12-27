import type { ISortedListSelection } from "../../api/interfaces/ISortedListSelection.ts";
import type { InfiniteData, UseInfiniteQueryResult } from "@tanstack/react-query";
import type { IApplication } from "../interfaces/IApplication.ts";
import type { IApplicationFilter } from "../interfaces/IApplicationFilter.ts";
import type { IPlatformPage } from "../interfaces/IPlatformPage.ts";
import { usePlatformList } from "./usePlatformList.ts";

/**
 * The OAuth applications of the organisation, page by page (`GET /organization/applications`); needs `platform.manage_applications`.
 *
 * @param input The filter, sort and page size of the list.
 * @returns The infinite query: one page per request, `fetchNextPage()` reads the next.
 */
export function useApplications(
  input?: ISortedListSelection<IApplicationFilter>,
): UseInfiniteQueryResult<InfiniteData<IPlatformPage<IApplication>, string | undefined>> {
  return usePlatformList({
    key: ["applications", "list"],
    input: input ?? {},
    readPage: (client, pageInput) => client.applications.page(pageInput),
  });
}
