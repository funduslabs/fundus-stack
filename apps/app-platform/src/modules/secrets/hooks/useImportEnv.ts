import { FundusError } from "@fundusstack/platform-sdk/core";
import { useMutation } from "@tanstack/react-query";
import { JSON_API_WRITE } from "../constants/JSON_API_WRITE.ts";
import type { IEnvFile } from "../interfaces/IEnvFile.ts";
import type { IEnvImport } from "../interfaces/IEnvImport.ts";
import { useRefreshSecrets } from "./useRefreshSecrets.ts";
import { useSecretsStore } from "./useSecretsStore.ts";

/**
 * Imports a `.env` file into a folder (`POST /secret-folders/{id}/import`),
 * all of its secrets or none.
 *
 * @param folderId The id of the folder.
 * @returns The import; the content of the file is dropped with the form.
 */
export function useImportEnv(folderId: string): IEnvImport {
  const { client } = useSecretsStore();
  const refresh = useRefreshSecrets();
  const { data, isPending, error, mutate } = useMutation({
    mutationFn: async (file: IEnvFile) => {
      const answer = await client.POST("/api/platform/v1/secret-folders/{id}/import", {
        params: { path: { id: folderId } },
        headers: JSON_API_WRITE,
        body: { data: { type: "secret-folders", attributes: { ...file } } },
      });
      if (answer.data === undefined) throw new FundusError("internal", folderId);
      return answer.data.meta;
    },
    onSuccess: refresh,
    // The cache of mutations must not keep the values in the file.
    gcTime: 0,
  });
  return { result: data, isPending, error, start: (file) => mutate(file) };
}
