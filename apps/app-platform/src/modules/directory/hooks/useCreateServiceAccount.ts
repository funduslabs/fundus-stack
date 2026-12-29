import type { IServiceAccount } from "@fundusstack/platform-sdk";
import type { IUsageFlow } from "@fundusstack/module-sdk";
import { platformQueryKey, usePlatformClient, valueOrThrow } from "@fundusstack/platform-sdk/react";
import { toast } from "@fundusstack/module-sdk/components";
import { type UseMutationResult, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import type { INewServiceAccountRequest } from "../interfaces/INewServiceAccountRequest.ts";
import { newServiceAccountOf } from "../services/newServiceAccountOf.ts";
import { useDirectoryText } from "./useDirectoryText.ts";

/**
 * Creates a service account (`POST /organization/service-accounts`) and opens it.
 *
 * @param onCreated Runs once the list is read again, before the new account opens.
 * @param flow Reports how the creation went.
 * @returns The mutation, which takes the form as submitted.
 */
export function useCreateServiceAccount(
  onCreated: () => void,
  flow: IUsageFlow,
): UseMutationResult<IServiceAccount, Error, INewServiceAccountRequest> {
  const t = useDirectoryText();
  const { client, ...scope } = usePlatformClient();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  return useMutation({
    mutationFn: flow.track((request: INewServiceAccountRequest) =>
      client.serviceAccounts.create(newServiceAccountOf(request)).then(valueOrThrow),
    ),
    onSuccess: async (created) => {
      await queryClient.invalidateQueries({ queryKey: platformQueryKey(scope, "serviceAccounts", "list") });
      toast(t("serviceAccountsCreated", { name: created.name }), { variant: "success" });
      onCreated();
      void navigate({ to: `/organization/service-accounts/${created.id}` });
    },
  });
}
