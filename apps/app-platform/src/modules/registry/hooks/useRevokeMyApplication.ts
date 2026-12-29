import { toast } from "@fundusstack/module-sdk/components";
import { type UseMutationResult, useMutation, useQueryClient } from "@tanstack/react-query";
import { useHost } from "../../../hooks/useHost.ts";
import { authorizedApplicationsPathOf } from "../services/authorizedApplicationsPathOf.ts";
import type { IAuthorizedApplication } from "../interfaces/IAuthorizedApplication.ts";
import { useRegistryText } from "./useRegistryText.ts";

/**
 * Revokes an application the user authorised: its consents in every
 * product and its tokens at once. Says how it went in a toast and reads
 * the applications again.
 *
 * @returns The mutation.
 */
export function useRevokeMyApplication(): UseMutationResult<Response, Error, IAuthorizedApplication> {
  const t = useRegistryText();
  const { session, fetch } = useHost();
  const queryClient = useQueryClient();
  const userId = session.principal.id;
  return useMutation({
    mutationFn: (application: IAuthorizedApplication) =>
      fetch(`${authorizedApplicationsPathOf(userId)}/${encodeURIComponent(application.id)}`, {
        method: "DELETE",
      }),
    onSuccess: (_response, application) => {
      toast(t("myApplicationsRevoked", { application: application.attributes.name }), {
        variant: "success",
      });
    },
    onError: () => toast(t.fixed("myApplicationsRevokeFailed"), { variant: "error" }),
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: ["platform", "users", userId, "applications"] }),
  });
}
