import type { IServiceAccount } from "@fundusstack/platform-sdk";
import { platformQueryKey, usePlatformClient, valueOrThrow } from "@fundusstack/platform-sdk/react";
import { toast } from "@fundusstack/module-sdk/components";
import { type UseMutationResult, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { useHost } from "../../../hooks/useHost.ts";
import { errorText } from "../../../services/errorText.ts";
import { useDirectoryText } from "./useDirectoryText.ts";

/**
 * Deletes a service account (`DELETE /organization/service-accounts/{id}`)
 * and goes back to the list.
 *
 * @param serviceAccount The account as shown.
 * @param onFailed Runs when the platform refused, before the account is read again.
 * @returns The mutation.
 */
export function useDeleteServiceAccount(
  serviceAccount: IServiceAccount,
  onFailed: () => void,
): UseMutationResult<void, Error, void> {
  const { i18n } = useHost();
  const t = useDirectoryText();
  const { client, ...scope } = usePlatformClient();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const itemKey = platformQueryKey(scope, "serviceAccounts", "get", serviceAccount.id);
  return useMutation({
    mutationFn: () => client.serviceAccounts.delete(serviceAccount).then(valueOrThrow),
    onSuccess: async () => {
      toast(t("serviceAccountsDetailDeleted", { name: serviceAccount.name }), { variant: "success" });
      await queryClient.invalidateQueries({ queryKey: platformQueryKey(scope, "serviceAccounts", "list") });
      await navigate({ to: "/organization/service-accounts" });
      queryClient.removeQueries({ queryKey: itemKey });
    },
    onError: async (error) => {
      toast(errorText(i18n, error), { variant: "error" });
      onFailed();
      await queryClient.invalidateQueries({ queryKey: itemKey });
    },
  });
}
