import type { InfiniteData, UseInfiniteQueryResult } from "@tanstack/react-query";
import type { Application } from "../interfaces/Application.ts";
import type { ApplicationFilter } from "../interfaces/ApplicationFilter.ts";
import type { SortedListInput } from "../interfaces/SortedListInput.ts";
import type { PlatformPage } from "../interfaces/PlatformPage.ts";
import { usePlatformList } from "./usePlatformList.ts";

/** The OAuth applications of the organisation, page by page (`GET /organization/applications`); needs `platform.manage_applications`. */
export function useApplications(
  input?: SortedListInput<ApplicationFilter>,
): UseInfiniteQueryResult<InfiniteData<PlatformPage<Application>, string | undefined>> {
  return usePlatformList({
    key: ["applications", "list"],
    input,
    readPage: (client, pageInput) => client.applications.page(pageInput),
  });
}
