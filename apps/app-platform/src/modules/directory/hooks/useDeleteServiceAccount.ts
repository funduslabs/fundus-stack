import type { IServiceAccount } from "@fundusstack/platform-sdk";
import { platformQueryKey, usePlatformClient, valueOrThrow } from "@fundusstack/platform-sdk/react";
import { toast } from "@fundusstack/module-sdk/components";
import { type QueryKey, type UseMutationResult, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { useHost } from "../../../hooks/useHost.ts";
import { errorText } from "../../../services/errorText.ts";
import { useDirectoryText } from "./useDirectoryText.ts";

/**
 * Deletes a service account (`DELETE /organization/service-accounts/{id}`)
 * and goes back to the list.
 *
 * @param onFailed Runs when the platform refused, before the account is read again.
 * @param onDeleted Runs once the account is deleted, instead of going back to the list.
 * @returns The mutation, which takes the account as read.
 */
export function useDeleteServiceAccount(
  onFailed?: () => void,
  onDeleted?: () => void,
): UseMutationResult<void, Error, IServiceAccount> {
  const { i18n } = useHost();
  const t = useDirectoryText();
  const { client, ...scope } = usePlatformClient();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const itemKeyOf = (id: string): QueryKey => platformQueryKey(scope, "serviceAccounts", "get", id);
  return useMutation({
    mutationFn: (serviceAccount: IServiceAccount) =>
      client.serviceAccounts.delete(serviceAccount).then(valueOrThrow),
    onSuccess: async (_, serviceAccount) => {
      toast(t("serviceAccountsDetailDeleted", { name: serviceAccount.name }), { variant: "success" });
      await queryClient.invalidateQueries({ queryKey: platformQueryKey(scope, "serviceAccounts", "list") });
      if (onDeleted === undefined) await navigate({ to: "/organization/service-accounts" });
      else onDeleted();
      queryClient.removeQueries({ queryKey: itemKeyOf(serviceAccount.id) });
    },
    onError: async (error, serviceAccount) => {
      toast(errorText(i18n, error), { variant: "error" });
      onFailed?.();
      await queryClient.invalidateQueries({ queryKey: itemKeyOf(serviceAccount.id) });
    },
  });
}
