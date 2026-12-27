import type { ISecretUri } from "@fundusstack/platform-sdk/secrets";
import { useQuery, type UseQueryResult } from "@tanstack/react-query";
import type { ISecretDetail } from "../interfaces/ISecretDetail.ts";
import { readSecretDetail } from "../services/readSecretDetail.ts";
import { retryUnlessSource } from "../services/retryUnlessSource.ts";
import { useSecretsStore } from "./useSecretsStore.ts";

/**
 * The secret a reference names, without its value.
 *
 * @param uri The reference.
 * @returns The query of the secret.
 */
export function useSecretDetail(uri: ISecretUri): UseQueryResult<ISecretDetail> {
  const { client, keyOf } = useSecretsStore();
  return useQuery({
    queryKey: keyOf("detail", uri),
    queryFn: ({ signal }) => readSecretDetail(client, uri, signal),
    retry: retryUnlessSource,
  });
}
