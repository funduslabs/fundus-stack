import {
  type InfiniteData,
  skipToken,
  type UseInfiniteQueryResult,
  useInfiniteQuery,
} from "@tanstack/react-query";
import type { Assignee } from "../interfaces/Assignee.ts";
import type { PageSizeInput } from "../interfaces/PageSizeInput.ts";
import type { PlatformPage } from "../interfaces/PlatformPage.ts";
import { nextPageParam } from "./nextPageParam.ts";
import { platformQueryKey } from "./platformQueryKey.ts";
import { usePlatformClient } from "./usePlatformClient.ts";
import { valueOrThrow } from "./valueOrThrow.ts";

/** Everyone holding a permission directly, page by page (`GET /organization/permissions/{id}/relationships/assignees`); waits while the id is `undefined`. */
export function usePermissionAssignees(
  id: string | undefined,
  input?: PageSizeInput,
): UseInfiniteQueryResult<InfiniteData<PlatformPage<Assignee>, string | undefined>> {
  const { client, ...scope } = usePlatformClient();
  return useInfiniteQuery({
    queryKey: platformQueryKey(scope, "permissions", "assignees", id, input ?? {}),
    queryFn:
      id === undefined
        ? skipToken
        : async ({ pageParam, signal }) =>
            valueOrThrow(
              await client.permissions.assigneesPage(id, {
                ...input,
                ...(pageParam === undefined ? {} : { after: pageParam }),
                signal,
              }),
            ),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: nextPageParam,
    // Never the data of another key, which may belong to another principal.
    placeholderData: () => undefined,
  });
}
