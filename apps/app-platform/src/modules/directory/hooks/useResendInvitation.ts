import { toast } from "@fundusstack/module-sdk/components";
import { type UseMutationResult, useMutation } from "@tanstack/react-query";
import { useHost } from "../../../hooks/useHost.ts";
import type { IReadDocument } from "../../../interfaces/IReadDocument.ts";
import { errorText } from "../../../services/errorText.ts";
import { writeDocument } from "../../../services/writeDocument.ts";
import { INVITATIONS_API_PATH } from "../interfaces/INVITATIONS_API_PATH.ts";
import { useRefreshInvitations } from "./useRefreshInvitations.ts";
import { useDirectoryText } from "./useDirectoryText.ts";

/**
 * Sends an invitation's mail again (`POST /organization/invitations/{id}/resend`),
 * with a new link and a new expiry.
 *
 * @param emailOf The address of an invitation by id, for the toast.
 * @returns The mutation, which takes the invitation's id.
 */
export function useResendInvitation(
  emailOf: (id: string) => string,
): UseMutationResult<IReadDocument<unknown> | undefined, Error, string> {
  const { i18n, fetch } = useHost();
  const t = useDirectoryText();
  const refresh = useRefreshInvitations();
  return useMutation({
    mutationFn: (id: string) =>
      writeDocument(fetch, {
        method: "POST",
        path: `${INVITATIONS_API_PATH}/${id}/resend`,
        isIdempotent: true,
      }),
    onSuccess: (_, id) => toast(t("invitationsResent", { email: emailOf(id) }), { variant: "success" }),
    onError: (error) => toast(errorText(i18n, error), { variant: "error" }),
    // Resending sends a new link with a new expiry.
    onSettled: refresh,
  });
}
