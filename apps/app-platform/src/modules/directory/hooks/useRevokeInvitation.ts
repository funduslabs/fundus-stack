import { toast } from "@fundusstack/module-sdk/components";
import { type UseMutationResult, useMutation } from "@tanstack/react-query";
import { useHost } from "../../../hooks/useHost.ts";
import type { IReadDocument } from "../../../interfaces/IReadDocument.ts";
import { errorText } from "../../../services/errorText.ts";
import { readDocument } from "../../../services/readDocument.ts";
import { writeDocument } from "../../../services/writeDocument.ts";
import type { IInvitationAttributes } from "../interfaces/IInvitationAttributes.ts";
import { INVITATIONS_API_PATH } from "../interfaces/INVITATIONS_API_PATH.ts";
import { useRefreshInvitations } from "./useRefreshInvitations.ts";
import { useDirectoryText } from "./useDirectoryText.ts";

/**
 * Revokes an invitation (`PATCH /organization/invitations/{id}` with
 * `If-Match`); its link stops working.
 *
 * @param emailOf The address of an invitation by id, for the toast.
 * @returns The mutation, which takes the invitation's id.
 */
export function useRevokeInvitation(
  emailOf: (id: string) => string,
): UseMutationResult<IReadDocument<unknown> | undefined, Error, string> {
  const { i18n, fetch } = useHost();
  const t = useDirectoryText();
  const refresh = useRefreshInvitations();
  return useMutation({
    // The list carries no ETag; the invitation's own answer does.
    mutationFn: async (id: string) => {
      const { etag } = await readDocument<IInvitationAttributes>(fetch, `${INVITATIONS_API_PATH}/${id}`);
      return writeDocument(fetch, {
        method: "PATCH",
        path: `${INVITATIONS_API_PATH}/${id}`,
        body: { data: { type: "invitations", id, attributes: { status: "revoked" } } },
        etag,
      });
    },
    onSuccess: (_, id) => toast(t("invitationsRevoked", { email: emailOf(id) }), { variant: "success" }),
    onError: (error) => toast(errorText(i18n, error), { variant: "error" }),
    onSettled: refresh,
  });
}
