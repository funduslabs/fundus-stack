import type { ServiceAccount } from "@fundusstack/platform-sdk";
import { platformQueryKey, usePlatformClient, valueOrThrow } from "@fundusstack/platform-sdk/react";
import { toast } from "@fundusstack/ui";
import { type UseMutationResult, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { useHost } from "../../../hooks/useHost.ts";
import type { INewServiceAccountRequest } from "../interfaces/INewServiceAccountRequest.ts";
import { newServiceAccountOf } from "../services/newServiceAccountOf.ts";

/**
 * Creates a service account (`POST /organization/service-accounts`) and opens it.
 *
 * @param onCreated Runs once the list is read again, before the new account opens.
 * @returns The mutation, which takes the form as submitted.
 */
export function useCreateServiceAccount(
  onCreated: () => void,
): UseMutationResult<ServiceAccount, Error, INewServiceAccountRequest> {
  const { i18n } = useHost();
  const { client, ...scope } = usePlatformClient();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  return useMutation({
    mutationFn: (request: INewServiceAccountRequest) =>
      client.serviceAccounts.create(newServiceAccountOf(request)).then(valueOrThrow),
    onSuccess: async (created) => {
      await queryClient.invalidateQueries({ queryKey: platformQueryKey(scope, "serviceAccounts", "list") });
      toast(i18n.t("serviceAccounts.created", { name: created.name }), { variant: "success" });
      onCreated();
      void navigate({ to: `/organization/service-accounts/${created.id}` });
    },
  });
}
