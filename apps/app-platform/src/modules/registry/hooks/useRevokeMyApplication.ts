import { toast } from "@fundusstack/ui";
import { type UseMutationResult, useMutation, useQueryClient } from "@tanstack/react-query";
import { useHost } from "../../../hooks/useHost.ts";
import { authorizedApplicationsPathOf } from "../services/authorizedApplicationsPathOf.ts";
import type { IAuthorizedApplication } from "../interfaces/IAuthorizedApplication.ts";

/**
 * Revokes an application the user authorised: its consents in every
 * product and its tokens at once. Says how it went in a toast and reads
 * the applications again.
 *
 * @returns The mutation.
 */
export function useRevokeMyApplication(): UseMutationResult<Response, Error, IAuthorizedApplication> {
  const { i18n, session, fetch } = useHost();
  const queryClient = useQueryClient();
  const userId = session.principal.id;
  return useMutation({
    mutationFn: (application: IAuthorizedApplication) =>
      fetch(`${authorizedApplicationsPathOf(userId)}/${encodeURIComponent(application.id)}`, {
        method: "DELETE",
      }),
    onSuccess: (_response, application) => {
      toast(i18n.t("myApplications.revoked", { application: application.attributes.name }), {
        variant: "success",
      });
    },
    onError: () => toast(i18n.t("myApplications.revokeFailed"), { variant: "error" }),
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: ["platform", "users", userId, "applications"] }),
  });
}
