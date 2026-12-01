import type { InfiniteData, UseInfiniteQueryResult } from "@tanstack/react-query";
import type { ListInput } from "../interfaces/ListInput.ts";
import type { Permission } from "../interfaces/Permission.ts";
import type { PermissionFilter } from "../interfaces/PermissionFilter.ts";
import type { PlatformPage } from "../interfaces/PlatformPage.ts";
import { usePlatformList } from "./usePlatformList.ts";

/** The permissions of the platform and the licensed products, page by page (`GET /organization/permissions`). */
export function usePermissions(
  input?: ListInput<PermissionFilter>,
): UseInfiniteQueryResult<InfiniteData<PlatformPage<Permission>, string | undefined>> {
  return usePlatformList({
    key: ["permissions", "list"],
    input,
    readPage: (client, pageInput) => client.permissions.page(pageInput),
  });
}
