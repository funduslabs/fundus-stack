import {
  type InfiniteData,
  skipToken,
  type UseInfiniteQueryResult,
  useInfiniteQuery,
} from "@tanstack/react-query";
import type { ServiceAccountCredential } from "../interfaces/ServiceAccountCredential.ts";
import type { PageSizeInput } from "../interfaces/PageSizeInput.ts";
import type { PlatformPage } from "../interfaces/PlatformPage.ts";
import { firstPageParam } from "../services/firstPageParam.ts";
import { nextPageParam } from "../services/nextPageParam.ts";
import { platformQueryKey } from "../services/platformQueryKey.ts";
import { usePlatformClient } from "./usePlatformClient.ts";
import { valueOrThrow } from "../services/valueOrThrow.ts";

/**
 * The client secrets and public keys of a service account that are not revoked, page by page (`GET /organization/service-accounts/{serviceAccountId}/service-account-credentials`); waits while the id is `undefined`.
 *
 * @param id The id of the resource; the query waits while it is `undefined`.
 * @param input The filter, sort and page size of the list.
 * @returns The infinite query: one page per request, `fetchNextPage()` reads the next.
 */
export function useServiceAccountCredentials(
  id: string | undefined,
  input?: PageSizeInput,
): UseInfiniteQueryResult<InfiniteData<PlatformPage<ServiceAccountCredential>, string | undefined>> {
  const { client, ...scope } = usePlatformClient();
  return useInfiniteQuery({
    queryKey: platformQueryKey(scope, "serviceAccounts", "credentials", id, input ?? {}),
    queryFn:
      id === undefined
        ? skipToken
        : async ({ pageParam, signal }) =>
            valueOrThrow(
              await client.serviceAccounts.credentials.page(id, {
                ...input,
                ...(pageParam === undefined ? {} : { after: pageParam }),
                signal,
              }),
            ),
    initialPageParam: firstPageParam(),
    getNextPageParam: nextPageParam,
    // Never the data of another key, which may belong to another principal.
    placeholderData: () => undefined,
  });
}
