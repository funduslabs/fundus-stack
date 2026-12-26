import { toast } from "@fundusstack/module-sdk/components";
import { useMutation } from "@tanstack/react-query";
import type { IFolderGrantItem } from "../interfaces/IFolderGrantItem.ts";
import type { IGrantRemoval } from "../interfaces/IGrantRemoval.ts";
import { useRefreshSecrets } from "./useRefreshSecrets.ts";
import { useSecretsErrorText } from "./useSecretsErrorText.ts";
import { useSecretsStore } from "./useSecretsStore.ts";
import { useSecretsText } from "./useSecretsText.ts";

/**
 * Takes a right on a folder away (`DELETE /secret-folders/{id}/secret-folder-grants/{id}`)
 * and says how it went in a toast.
 *
 * @param secretFolderId The id of the folder the right was given on.
 * @returns The removal of a right.
 */
export function useTakeAccess(secretFolderId: string): IGrantRemoval {
  const { client } = useSecretsStore();
  const t = useSecretsText();
  const describe = useSecretsErrorText();
  const refresh = useRefreshSecrets();
  const { mutate, isPending } = useMutation({
    mutationFn: async ({ id }: IFolderGrantItem) => {
      await client.DELETE("/api/platform/v1/secret-folders/{secretFolderId}/secret-folder-grants/{id}", {
        params: { path: { secretFolderId, id } },
      });
    },
    onSuccess: (_data, { label }) => {
      toast(t("accessTaken", { name: label }), { variant: "success" });
    },
    onError: (error) => {
      toast(describe(error), { variant: "error" });
    },
    onSettled: refresh,
  });
  return { isRemoving: isPending, remove: (item) => mutate(item) };
}
