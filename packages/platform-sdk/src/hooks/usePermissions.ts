import type { IListSelection } from "@fundusstack/api-client";
import type { InfiniteData, UseInfiniteQueryResult } from "@tanstack/react-query";
import type { Permission } from "../interfaces/Permission.ts";
import type { PermissionFilter } from "../interfaces/PermissionFilter.ts";
import type { PlatformPage } from "../interfaces/PlatformPage.ts";
import { usePlatformList } from "./usePlatformList.ts";

/**
 * The permissions of the platform and every installed product, page by page (`GET /organization/permissions`).
 *
 * @param input The filter, sort and page size of the list.
 * @returns The infinite query: one page per request, `fetchNextPage()` reads the next.
 */
export function usePermissions(
  input?: IListSelection<PermissionFilter>,
): UseInfiniteQueryResult<InfiniteData<PlatformPage<Permission>, string | undefined>> {
  return usePlatformList({
    key: ["permissions", "list"],
    input: input ?? {},
    readPage: (client, pageInput) => client.permissions.page(pageInput),
  });
}
