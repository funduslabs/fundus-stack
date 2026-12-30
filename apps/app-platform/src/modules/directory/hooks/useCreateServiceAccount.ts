import type { IUsageFlow } from "@fundusstack/module-sdk";
import { platformQueryKey, usePlatformClient, valueOrThrow } from "@fundusstack/platform-sdk/react";
import { toast } from "@fundusstack/module-sdk/components";
import { type UseMutationResult, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { useHost } from "../../../hooks/useHost.ts";
import { describeWriteError } from "../../../services/describeWriteError.ts";
import type { ICreatedServiceAccount } from "../interfaces/ICreatedServiceAccount.ts";
import type { INewServiceAccountRequest } from "../interfaces/INewServiceAccountRequest.ts";
import { giveServiceAccountAccess } from "../services/giveServiceAccountAccess.ts";
import { newServiceAccountOf } from "../services/newServiceAccountOf.ts";
import { useDirectoryText } from "./useDirectoryText.ts";

/**
 * Creates a service account (`POST /organization/service-accounts`), gives it the roles and permissions
 * picked and opens it. What the platform refuses of them is said in a toast, and the account stays.
 *
 * @param onCreated Runs once the list is read again, before the new account opens.
 * @param flow Reports how the creation went.
 * @returns The mutation, which takes the form as submitted.
 */
export function useCreateServiceAccount(
  onCreated: () => void,
  flow: IUsageFlow,
): UseMutationResult<ICreatedServiceAccount, Error, INewServiceAccountRequest> {
  const { i18n } = useHost();
  const t = useDirectoryText();
  const { client, ...scope } = usePlatformClient();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  return useMutation({
    mutationFn: flow.track(async (request: INewServiceAccountRequest) => {
      const account = await client.serviceAccounts.create(newServiceAccountOf(request)).then(valueOrThrow);
      const { roleIds, permissionIds } = request.draft;
      const access = { serviceAccountId: account.id, roleIds, permissionIds };
      return { account, refusals: await giveServiceAccountAccess(client, access) };
    }),
    onSuccess: async ({ account, refusals }) => {
      await queryClient.invalidateQueries({ queryKey: platformQueryKey(scope, "serviceAccounts", "list") });
      toast(t("serviceAccountsCreated", { name: account.name }), { variant: "success" });
      onCreated();
      void navigate({ to: `/organization/service-accounts/${account.id}` });
      for (const { kind, error } of refusals) {
        toast(
          t.fixed(kind === "roles" ? "serviceAccountsRolesRefused" : "serviceAccountsPermissionsRefused"),
          {
            variant: "error",
            description: describeWriteError(i18n, error),
          },
        );
      }
    },
  });
}
