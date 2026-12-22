import { useMutation, type UseMutationResult } from "@tanstack/react-query";
import type { IGiveAccessInput } from "../interfaces/IGiveAccessInput.ts";
import { giveRight } from "../services/giveRight.ts";
import { useRefreshSecrets } from "./useRefreshSecrets.ts";
import { useSecretsStore } from "./useSecretsStore.ts";

/**
 * Gives a right on a folder, one request per principal. The first refusal
 * stops it, and those given it before keep it.
 *
 * @param secretFolderId The id of the folder.
 * @returns The mutation.
 */
export function useGiveAccess(secretFolderId: string): UseMutationResult<void, Error, IGiveAccessInput> {
  const { client } = useSecretsStore();
  const refresh = useRefreshSecrets();
  return useMutation({
    mutationFn: async ({ principals, ...input }) => {
      for (const principal of principals) await giveRight(client, { secretFolderId, principal, ...input });
    },
    onSettled: refresh,
  });
}
