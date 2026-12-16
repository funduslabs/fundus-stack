import {
  type InfiniteData,
  skipToken,
  type UseInfiniteQueryResult,
  useInfiniteQuery,
} from "@tanstack/react-query";
import type { ServiceAccountCredential } from "../interfaces/ServiceAccountCredential.ts";
import type { PageSizeInput } from "../interfaces/PageSizeInput.ts";
import type { PlatformPage } from "../interfaces/PlatformPage.ts";
import { nextPageParam } from "./nextPageParam.ts";
import { platformQueryKey } from "./platformQueryKey.ts";
import { usePlatformClient } from "./usePlatformClient.ts";
import { valueOrThrow } from "./valueOrThrow.ts";

/** The client secrets and public keys of a service account that are not revoked, page by page (`GET /organization/service-accounts/{id}/credentials`); waits while the id is `undefined`. */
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
    initialPageParam: undefined as string | undefined,
    getNextPageParam: nextPageParam,
    // Never the data of another key, which may belong to another principal.
    placeholderData: () => undefined,
  });
}
