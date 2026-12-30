import type { IUsageFlow } from "@fundusstack/module-sdk";
import { toast } from "@fundusstack/module-sdk/components";
import { type UseMutationResult, useMutation, useQueryClient } from "@tanstack/react-query";
import { useHost } from "../../../hooks/useHost.ts";
import { useScopedQueryKey } from "../../../hooks/useScopedQueryKey.ts";
import type { IReadDocument } from "../../../interfaces/IReadDocument.ts";
import { writeDocument } from "../../../services/writeDocument.ts";
import { INVITATIONS_API_PATH } from "../interfaces/INVITATIONS_API_PATH.ts";
import type { IUserInvitation } from "../interfaces/IUserInvitation.ts";
import { invitationDocumentOf } from "../services/invitationDocumentOf.ts";
import { useDirectoryText } from "./useDirectoryText.ts";

/**
 * Invites someone by email (`POST /organization/invitations`); the platform
 * sends the mail. The pending invitations are read again afterwards.
 *
 * @param onInvited Runs once the platform took the invitation, before the
 *   invitations are read again.
 * @param flow Reports how the invitation went.
 * @returns The mutation, which takes the address, the teams and the roles.
 */
export function useInviteUser(
  onInvited: () => void,
  flow: IUsageFlow,
): UseMutationResult<IReadDocument<unknown> | undefined, Error, IUserInvitation> {
  const { fetch } = useHost();
  const t = useDirectoryText();
  const queryClient = useQueryClient();
  const key = useScopedQueryKey();
  return useMutation({
    mutationFn: flow.track((invitation: IUserInvitation) =>
      writeDocument(fetch, {
        method: "POST",
        path: INVITATIONS_API_PATH,
        body: invitationDocumentOf(invitation),
        isIdempotent: true,
      }),
    ),
    onSuccess: async (_, { email }) => {
      toast(t("invitationsSent", { email }), { variant: "success" });
      onInvited();
      await queryClient.invalidateQueries({ queryKey: key("invitations") });
    },
  });
}
