import {
  type InfiniteData,
  skipToken,
  type UseInfiniteQueryResult,
  useInfiniteQuery,
} from "@tanstack/react-query";
import type { Assignee } from "../interfaces/Assignee.ts";
import type { PageSizeInput } from "../interfaces/PageSizeInput.ts";
import type { PlatformPage } from "../interfaces/PlatformPage.ts";
import { platformQueryKey } from "./platformQueryKey.ts";
import { usePlatformClient } from "./usePlatformClient.ts";

/** Everyone holding a permission directly, page by page (`GET /organization/permissions/{id}/relationships/assignees`); waits while the id is `undefined`. */
export function usePermissionAssignees(
  id: string | undefined,
  input?: PageSizeInput,
): UseInfiniteQueryResult<InfiniteData<PlatformPage<Assignee>, string | undefined>> {
  const { client, tenantId } = usePlatformClient();
  return useInfiniteQuery({
    queryKey: platformQueryKey(tenantId, "permissions", "assignees", id, input ?? {}),
    queryFn:
      id === undefined
        ? skipToken
        : ({ pageParam }) =>
            client.permissions.assigneesPage(id, {
              ...input,
              ...(pageParam === undefined ? {} : { after: pageParam }),
            }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (page) => page.after,
  });
}
