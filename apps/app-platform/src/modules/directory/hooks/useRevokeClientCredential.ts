import type { ServiceAccount, ServiceAccountCredential } from "@fundusstack/platform-sdk";
import { platformQueryKey, usePlatformClient, valueOrThrow } from "@fundusstack/platform-sdk/react";
import { toast } from "@fundusstack/ui";
import { type UseMutationResult, useMutation, useQueryClient } from "@tanstack/react-query";
import { useHost } from "../../../hooks/useHost.ts";
import { errorText } from "../../../services/errorText.ts";
import { useDirectoryText } from "./useDirectoryText.ts";

/**
 * Revokes a client credential of a service account
 * (`DELETE /organization/service-accounts/{id}/credentials/{credentialId}`).
 *
 * @param serviceAccount The account.
 * @param onSettled Runs once the platform answered either way.
 * @returns The mutation, which takes the credential.
 */
export function useRevokeClientCredential(
  serviceAccount: ServiceAccount,
  onSettled: () => void,
): UseMutationResult<void, Error, ServiceAccountCredential> {
  const { i18n } = useHost();
  const t = useDirectoryText();
  const { client, ...scope } = usePlatformClient();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (credential: ServiceAccountCredential) =>
      client.serviceAccounts.credentials
        .revoke({ serviceAccountId: serviceAccount.id, credentialId: credential.id })
        .then(valueOrThrow),
    onSuccess: async (_result, credential) => {
      await queryClient.invalidateQueries({
        queryKey: platformQueryKey(scope, "serviceAccounts", "credentials", serviceAccount.id),
      });
      toast(t("serviceAccountsCredentialsRevoked", { name: credential.name }), { variant: "success" });
    },
    onError: (error) => toast(errorText(i18n, error), { variant: "error" }),
    onSettled,
  });
}
