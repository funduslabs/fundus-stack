import type { CreatedServiceAccountCredential } from "@fundusstack/platform-sdk";
import { platformQueryKey, usePlatformClient, valueOrThrow } from "@fundusstack/platform-sdk/react";
import { toast } from "@fundusstack/ui";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import type { IClientCredentialRequest } from "../interfaces/IClientCredentialRequest.ts";
import type { IPublicJwk } from "../interfaces/IPublicJwk.ts";
import type { IUseClientCredentialRequestArgs } from "../interfaces/IUseClientCredentialRequestArgs.ts";
import { useDirectoryText } from "./useDirectoryText.ts";

/**
 * Creates a client credential of a service account. The secret stays in
 * this component: issuing is no mutation of the shared query client, whose
 * cache would keep the request and with it the secret after the dialog is gone.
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
  const { client, ...scope } = usePlatformClient();
  const queryClient = useQueryClient();
  const [created, setCreated] = useState<CreatedServiceAccountCredential | undefined>();
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const issue = async (name: string, publicKey: IPublicJwk | undefined): Promise<void> => {
    setIsPending(true);
    setError(null);
    try {
      const credential = await client.serviceAccounts.credentials
        .create({
          serviceAccountId: serviceAccount.id,
          name,
          kind,
          ...(publicKey === undefined ? {} : { publicKey }),
        })
        .then(valueOrThrow);
      void queryClient.invalidateQueries({
        queryKey: platformQueryKey(scope, "serviceAccounts", "credentials", serviceAccount.id),
      });
      if (kind === "secret") return setCreated(credential);
      toast(t("serviceAccountsCredentialsRegistered", { name: credential.credential.name }), {
        variant: "success",
      });
      onRegistered();
    } catch (failure) {
      setError(failure);
    } finally {
      setIsPending(false);
    }
  };
  return { created, isPending, error, issue, clear: () => setCreated(undefined) };
}
