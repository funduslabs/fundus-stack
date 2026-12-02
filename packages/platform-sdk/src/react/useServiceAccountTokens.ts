import {
  type InfiniteData,
  skipToken,
  type UseInfiniteQueryResult,
  useInfiniteQuery,
} from "@tanstack/react-query";
import type { ApiToken } from "../interfaces/ApiToken.ts";
import type { PageSizeInput } from "../interfaces/PageSizeInput.ts";
import type { PlatformPage } from "../interfaces/PlatformPage.ts";
import { nextPageParam } from "./nextPageParam.ts";
import { platformQueryKey } from "./platformQueryKey.ts";
import { usePlatformClient } from "./usePlatformClient.ts";

/** The tokens of a service account that are not revoked, page by page (`GET /organization/service-accounts/{id}/tokens`); waits while the id is `undefined`. */
export function useServiceAccountTokens(
  id: string | undefined,
  input?: PageSizeInput,
): UseInfiniteQueryResult<InfiniteData<PlatformPage<ApiToken>, string | undefined>> {
  const { client, ...scope } = usePlatformClient();
  return useInfiniteQuery({
    queryKey: platformQueryKey(scope, "serviceAccounts", "tokens", id, input ?? {}),
    queryFn:
      id === undefined
        ? skipToken
        : ({ pageParam, signal }) =>
            client.serviceAccounts.tokens.page(id, {
              ...input,
              ...(pageParam === undefined ? {} : { after: pageParam }),
              signal,
            }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: nextPageParam,
    // Never the data of another key, which may belong to another principal.
    placeholderData: () => undefined,
  });
}
