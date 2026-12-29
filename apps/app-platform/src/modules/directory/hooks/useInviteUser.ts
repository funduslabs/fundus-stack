import type { IUsageFlow } from "@fundusstack/module-sdk";
import { toast } from "@fundusstack/module-sdk/components";
import { type UseMutationResult, useMutation, useQueryClient } from "@tanstack/react-query";
import { useHost } from "../../../hooks/useHost.ts";
import { useScopedQueryKey } from "../../../hooks/useScopedQueryKey.ts";
import type { IReadDocument } from "../../../interfaces/IReadDocument.ts";
import { writeDocument } from "../../../services/writeDocument.ts";
import { INVITATIONS_API_PATH } from "../interfaces/INVITATIONS_API_PATH.ts";
import { useDirectoryText } from "./useDirectoryText.ts";

/**
 * Invites someone by email (`POST /organization/invitations`); the platform
 * sends the mail. The pending invitations are read again afterwards.
 *
 * @param onInvited Runs once the platform took the invitation, before the
 *   invitations are read again.
 * @param flow Reports how the invitation went.
 * @returns The mutation, which takes the address.
 */
export function useInviteUser(
  onInvited: () => void,
  flow: IUsageFlow,
): UseMutationResult<IReadDocument<unknown> | undefined, Error, string> {
  const { fetch } = useHost();
  const t = useDirectoryText();
  const queryClient = useQueryClient();
  const key = useScopedQueryKey();
  return useMutation({
    mutationFn: flow.track((address: string) =>
      writeDocument(fetch, {
        method: "POST",
        path: INVITATIONS_API_PATH,
        body: { data: { type: "invitations", attributes: { email: address } } },
        isIdempotent: true,
      }),
    ),
    onSuccess: async (_, address) => {
      toast(t("invitationsSent", { email: address }), { variant: "success" });
      onInvited();
      await queryClient.invalidateQueries({ queryKey: key("invitations") });
    },
  });
}
