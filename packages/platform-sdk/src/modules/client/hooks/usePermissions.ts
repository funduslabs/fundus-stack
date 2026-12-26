import type { IListSelection } from "../../api/interfaces/IListSelection.ts";
import type { InfiniteData, UseInfiniteQueryResult } from "@tanstack/react-query";
import type { IPermission } from "../interfaces/IPermission.ts";
import type { IPermissionFilter } from "../interfaces/IPermissionFilter.ts";
import type { IPlatformPage } from "../interfaces/IPlatformPage.ts";
import { usePlatformList } from "./usePlatformList.ts";

/**
 * The permissions of the platform and every installed product, page by page (`GET /organization/permissions`).
 *
 * @param input The filter, sort and page size of the list.
 * @returns The infinite query: one page per request, `fetchNextPage()` reads the next.
 */
export function usePermissions(
  input?: IListSelection<IPermissionFilter>,
): UseInfiniteQueryResult<InfiniteData<IPlatformPage<IPermission>, string | undefined>> {
  return usePlatformList({
    key: ["permissions", "list"],
    input: input ?? {},
    readPage: (client, pageInput) => client.permissions.page(pageInput),
  });
}
