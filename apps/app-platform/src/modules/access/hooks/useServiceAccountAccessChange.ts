import type { IAssignmentChange } from "@fundusstack/platform-sdk";
import { platformQueryKey, usePlatformClient, valueOrThrow } from "@fundusstack/platform-sdk/react";
import { toast } from "@fundusstack/module-sdk/components";
import { type UseMutationResult, useMutation, useQueryClient } from "@tanstack/react-query";
import { useHost } from "../../../hooks/useHost.ts";
import { errorText } from "../../../services/errorText.ts";
import type { IServiceAccountAccessChange } from "../interfaces/IServiceAccountAccessChange.ts";
import { useAccessText } from "./useAccessText.ts";

/**
 * Gives a service account a role or permission directly, or takes it back;
 * a toast says what happened, also when the platform
 * refuses what the caller does not hold itself.
 *
 * @param serviceAccountId The service account.
 * @returns The mutation.
 */
export function useServiceAccountAccessChange(
  serviceAccountId: string,
): UseMutationResult<void, Error, IServiceAccountAccessChange> {
  const { i18n } = useHost();
  const t = useAccessText();
  const { client, ...scope } = usePlatformClient();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ kind, action, id }: IServiceAccountAccessChange) => {
      const input: IAssignmentChange = { serviceAccountId, ids: [id] };
      const accounts = client.serviceAccounts;
      if (kind === "roles") {
        return (action === "add" ? accounts.addRoles(input) : accounts.removeRoles(input)).then(valueOrThrow);
      }
      return (action === "add" ? accounts.addPermissions(input) : accounts.removePermissions(input)).then(
        valueOrThrow,
      );
    },
    onSuccess: async (_result, { kind, action, label }) => {
      await queryClient.invalidateQueries({
        queryKey: platformQueryKey(scope, "serviceAccounts", kind, serviceAccountId),
      });
      toast(t(action === "add" ? "editorAdded" : "editorRemoved", { name: label }), {
        variant: "success",
      });
    },
    onError: (error) => toast(errorText(i18n, error), { variant: "error" }),
  });
}
