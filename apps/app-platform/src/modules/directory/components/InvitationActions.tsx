import { Button } from "@fundusstack/ui";
import { Ban, Send } from "lucide-react";
import type { JSX } from "react";
import { ConfirmButton } from "../../../components/ConfirmButton.tsx";
import { useHost } from "../../../hooks/useHost.ts";
import type { IInvitationActionsProps } from "../interfaces/IInvitationActionsProps.ts";

/**
 * Sends an invitation's mail again, or revokes it after asking.
 *
 * @param props The invitation and the two changes.
 * @returns The buttons.
 */
export function InvitationActions({ invitation, resend, revoke }: IInvitationActionsProps): JSX.Element {
  const { i18n } = useHost();
  const { id, attributes } = invitation;
  function handleResend(): void {
    resend.mutate(id);
  }
  function handleRevoke(): void {
    revoke.mutate(id);
  }
  return (
    <div className="flex justify-end gap-2">
      <Button
        size="sm"
        variant="ghost"
        disabled={resend.isPending}
        aria-label={i18n.t("invitations.resendFor", { email: attributes.email })}
        onClick={handleResend}
      >
        <Send />
        {i18n.t("invitations.resend")}
      </Button>
      <ConfirmButton
        size="sm"
        variant="danger-ghost"
        tone="danger"
        disabled={revoke.isPending}
        aria-label={i18n.t("invitations.revokeFor", { email: attributes.email })}
        title={i18n.t("invitations.revokeTitle")}
        description={i18n.t("invitations.revokeDescription", { email: attributes.email })}
        confirm={i18n.t("invitations.revoke")}
        onConfirm={handleRevoke}
      >
        <Ban />
        {i18n.t("invitations.revoke")}
      </ConfirmButton>
    </div>
  );
}
