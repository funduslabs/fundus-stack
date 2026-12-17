import { toast } from "@fundusstack/ui";
import { type UseMutationResult, useMutation, useQueryClient } from "@tanstack/react-query";
import { useHost } from "../../../hooks/useHost.ts";
import { useScopedQueryKey } from "../../../hooks/useScopedQueryKey.ts";
import type { IReadDocument } from "../../../interfaces/IReadDocument.ts";
import { writeDocument } from "../../../services/writeDocument.ts";
import { INVITATIONS_API_PATH } from "../interfaces/INVITATIONS_API_PATH.ts";

/**
 * Invites someone by email (`POST /organization/invitations`); the platform
 * sends the mail. The pending invitations are read again afterwards.
 *
 * @param onInvited Runs once the platform took the invitation, before the
 *   invitations are read again.
 * @returns The mutation, which takes the address.
 */
export function useInviteUser(
  onInvited: () => void,
): UseMutationResult<IReadDocument<unknown> | undefined, Error, string> {
  const { i18n, fetch } = useHost();
  const queryClient = useQueryClient();
  const key = useScopedQueryKey();
  return useMutation({
    mutationFn: (address: string) =>
      writeDocument(fetch, {
        method: "POST",
        path: INVITATIONS_API_PATH,
        body: { data: { type: "invitations", attributes: { email: address } } },
        isIdempotent: true,
      }),
    onSuccess: async (_, address) => {
      toast(i18n.t("invitations.sent", { email: address }), { variant: "success" });
      onInvited();
      await queryClient.invalidateQueries({ queryKey: key("invitations") });
    },
  });
}
