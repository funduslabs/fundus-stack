import type { ISortedListSelection } from "@fundusstack/api-client";
import type { InfiniteData, UseInfiniteQueryResult } from "@tanstack/react-query";
import type { Role } from "../interfaces/Role.ts";
import type { RoleFilter } from "../interfaces/RoleFilter.ts";
import type { PlatformPage } from "../interfaces/PlatformPage.ts";
import { usePlatformList } from "./usePlatformList.ts";

/**
 * The roles of the organisation, page by page (`GET /organization/roles`).
 *
 * @param input The filter, sort and page size of the list.
 * @returns The infinite query: one page per request, `fetchNextPage()` reads the next.
 */
export function useRoles(
  input?: ISortedListSelection<RoleFilter>,
): UseInfiniteQueryResult<InfiniteData<PlatformPage<Role>, string | undefined>> {
  return usePlatformList({
    key: ["roles", "list"],
    input: input ?? {},
    readPage: (client, pageInput) => client.roles.page(pageInput),
  });
}
