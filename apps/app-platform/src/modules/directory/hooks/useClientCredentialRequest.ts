import { usePlatformClient, valueOrThrow } from "@fundusstack/platform-sdk/react";
import { toast } from "@fundusstack/module-sdk/components";
import { QueryClient, useMutation } from "@tanstack/react-query";
import { useState } from "react";
import type { IClientCredentialInput } from "../interfaces/IClientCredentialInput.ts";
import type { IClientCredentialRequest } from "../interfaces/IClientCredentialRequest.ts";
import type { IUseClientCredentialRequestArgs } from "../interfaces/IUseClientCredentialRequestArgs.ts";
import { useDirectoryText } from "./useDirectoryText.ts";
import { useRefreshClientCredentials } from "./useRefreshClientCredentials.ts";

/**
 * Creates a client credential of a service account
 * (`POST /organization/service-accounts/{serviceAccountId}/service-account-credentials`). The secret stays
 * with the dialog: the mutation runs on a query client of the dialog's
 * own, dropped with it, never on the shared one, whose cache would keep the
 * answer and with it the secret after the dialog is gone.
 *
 * @param args The account, the kind and what happens once a key is registered.
 * @returns The creation and the secret.
 */
export function useClientCredentialRequest({
  serviceAccount,
  kind,
  onRegistered,
}: IUseClientCredentialRequestArgs): IClientCredentialRequest {
  const t = useDirectoryText();
  const { client } = usePlatformClient();
  const refresh = useRefreshClientCredentials(serviceAccount.id);
  const [dialogClient] = useState(() => new QueryClient());
  const issue = useMutation(
    {
      mutationFn: ({ name, publicKey }: IClientCredentialInput) =>
        client.serviceAccounts.credentials
          .create({
            serviceAccountId: serviceAccount.id,
            name,
            kind,
            ...(publicKey === undefined ? {} : { publicKey }),
          })
          .then(valueOrThrow),
      onSuccess: (credential) => {
        void refresh();
        if (kind === "secret") return;
        toast(t("serviceAccountsCredentialsRegistered", { name: credential.credential.name }), {
          variant: "success",
        });
        onRegistered();
      },
    },
    dialogClient,
  );
  return {
    created: kind === "secret" ? issue.data : undefined,
    isPending: issue.isPending,
    error: issue.error,
    issue: (request) => issue.mutate(request),
    clear: () => issue.reset(),
  };
}
