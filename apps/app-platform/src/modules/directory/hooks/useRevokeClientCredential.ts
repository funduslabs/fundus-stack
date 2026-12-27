import type { IServiceAccount, IServiceAccountCredential } from "@fundusstack/platform-sdk";
import { usePlatformClient, valueOrThrow } from "@fundusstack/platform-sdk/react";
import { toast } from "@fundusstack/module-sdk/components";
import { type UseMutationResult, useMutation } from "@tanstack/react-query";
import { useHost } from "../../../hooks/useHost.ts";
import { errorText } from "../../../services/errorText.ts";
import { useDirectoryText } from "./useDirectoryText.ts";
import { useRefreshClientCredentials } from "./useRefreshClientCredentials.ts";

/**
 * Revokes a client credential of a service account
 * (`DELETE /organization/service-accounts/{serviceAccountId}/service-account-credentials/{id}`).
 *
 * @param serviceAccount The account.
 * @param onSettled Runs once the platform answered either way.
 * @returns The mutation, which takes the credential.
 */
export function useRevokeClientCredential(
  serviceAccount: IServiceAccount,
  onSettled: () => void,
): UseMutationResult<void, Error, IServiceAccountCredential> {
  const { i18n } = useHost();
  const t = useDirectoryText();
  const { client } = usePlatformClient();
  const refresh = useRefreshClientCredentials(serviceAccount.id);
  return useMutation({
    mutationFn: (credential: IServiceAccountCredential) =>
      client.serviceAccounts.credentials
        .revoke({ serviceAccountId: serviceAccount.id, credentialId: credential.id })
        .then(valueOrThrow),
    onSuccess: async (_result, credential) => {
      await refresh();
      toast(t("serviceAccountsCredentialsRevoked", { name: credential.name }), { variant: "success" });
    },
    onError: (error) => toast(errorText(i18n, error), { variant: "error" }),
    onSettled,
  });
}
