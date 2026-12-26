import type { ISortedListSelection } from "../../api/interfaces/ISortedListSelection.ts";
import type { InfiniteData, UseInfiniteQueryResult } from "@tanstack/react-query";
import type { IRole } from "../interfaces/IRole.ts";
import type { IRoleFilter } from "../interfaces/IRoleFilter.ts";
import type { IPlatformPage } from "../interfaces/IPlatformPage.ts";
import { usePlatformList } from "./usePlatformList.ts";

/**
 * The roles of the organisation, page by page (`GET /organization/roles`).
 *
 * @param input The filter, sort and page size of the list.
 * @returns The infinite query: one page per request, `fetchNextPage()` reads the next.
 */
export function useRoles(
  input?: ISortedListSelection<IRoleFilter>,
): UseInfiniteQueryResult<InfiniteData<IPlatformPage<IRole>, string | undefined>> {
  return usePlatformList({
    key: ["roles", "list"],
    input: input ?? {},
    readPage: (client, pageInput) => client.roles.page(pageInput),
  });
}
