import { skipToken, useQuery } from "@tanstack/react-query";
import { useSecretStore } from "./useSecretStore.ts";

/**
 * Whether the user may create secrets in a folder.
 *
 * @param folderId The id of the folder; `undefined` for none.
 * @returns `true` once the platform says the user holds `write` on it.
 */
export function useCanWriteSecrets(folderId: string | undefined): boolean {
  const { client, keyOf } = useSecretStore();
  const { data } = useQuery({
    queryKey: keyOf("rights", folderId),
    queryFn:
      folderId === undefined
        ? skipToken
        : async ({ signal }) => {
            const params = { path: { id: folderId } };
            const answer = await client.GET("/api/platform/v1/secret-folders/{id}", { params, signal });
            return answer.data?.meta.rights ?? [];
          },
    placeholderData: () => undefined,
  });
  return data?.includes("write") ?? false;
}
