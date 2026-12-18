import type { ISortedListSelection } from "@fundusstack/api-client";
import type { InfiniteData, UseInfiniteQueryResult } from "@tanstack/react-query";
import type { Application } from "../interfaces/Application.ts";
import type { ApplicationFilter } from "../interfaces/ApplicationFilter.ts";
import type { PlatformPage } from "../interfaces/PlatformPage.ts";
import { usePlatformList } from "./usePlatformList.ts";

/**
 * The OAuth applications of the organisation, page by page (`GET /organization/applications`); needs `platform.manage_applications`.
 *
 * @param input The filter, sort and page size of the list.
 * @returns The infinite query: one page per request, `fetchNextPage()` reads the next.
 */
export function useApplications(
  input?: ISortedListSelection<ApplicationFilter>,
): UseInfiniteQueryResult<InfiniteData<PlatformPage<Application>, string | undefined>> {
  return usePlatformList({
    key: ["applications", "list"],
    input: input ?? {},
    readPage: (client, pageInput) => client.applications.page(pageInput),
  });
}
