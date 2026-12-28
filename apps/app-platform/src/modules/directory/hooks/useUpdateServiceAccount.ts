import type { IServiceAccount } from "@fundusstack/platform-sdk";
import { platformQueryKey, usePlatformClient, valueOrThrow } from "@fundusstack/platform-sdk/react";
import { toast } from "@fundusstack/module-sdk/components";
import { type QueryKey, type UseMutationResult, useMutation, useQueryClient } from "@tanstack/react-query";
import { useHost } from "../../../hooks/useHost.ts";
import { errorText } from "../../../services/errorText.ts";
import type { IServiceAccountUpdateArgs } from "../interfaces/IServiceAccountUpdateArgs.ts";
import { useDirectoryText } from "./useDirectoryText.ts";

/**
 * Suspends or reactivates a service account (`PATCH
 * /organization/service-accounts/{id}`). The answer replaces the account
 * shown; after a refusal the account is read again.
 *
 * @param onSettled Runs once the platform answered either way.
 * @returns The mutation, which takes the account as read and the changes.
 */
export function useUpdateServiceAccount(
  onSettled?: () => void,
): UseMutationResult<IServiceAccount, Error, IServiceAccountUpdateArgs> {
  const { i18n } = useHost();
  const t = useDirectoryText();
  const { client, ...scope } = usePlatformClient();
  const queryClient = useQueryClient();
  const itemKeyOf = (id: string): QueryKey => platformQueryKey(scope, "serviceAccounts", "get", id);
  return useMutation({
    mutationFn: (input: IServiceAccountUpdateArgs) => client.serviceAccounts.update(input).then(valueOrThrow),
    onSuccess: async (updated) => {
      // A read still on its way would show the account as it was.
      await queryClient.cancelQueries({ queryKey: itemKeyOf(updated.id) });
      queryClient.setQueryData(itemKeyOf(updated.id), updated);
      // The list reads again when it is shown; this account only when it is unknown how it is now.
      await queryClient.invalidateQueries({ queryKey: platformQueryKey(scope, "serviceAccounts", "list") });
      const key =
        updated.status === "suspended"
          ? "serviceAccountsDetailSuspended"
          : "serviceAccountsDetailReactivated";
      toast(t(key, { name: updated.name }), { variant: "success" });
    },
    onError: async (error, { serviceAccount }) => {
      toast(errorText(i18n, error), { variant: "error" });
      await queryClient.invalidateQueries({ queryKey: itemKeyOf(serviceAccount.id) });
    },
    onSettled: () => onSettled?.(),
  });
}
