import { Button } from "@fundusstack/module-sdk/components";
import { Ban, Send } from "lucide-react";
import type { JSX } from "react";
import { ConfirmButton } from "../../../components/ConfirmButton.tsx";
import type { IInvitationActionsProps } from "../interfaces/IInvitationActionsProps.ts";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";

/**
 * Sends an invitation's mail again, or revokes it after asking.
 *
 * @param props The invitation and the two changes.
 * @returns The buttons.
 */
export function InvitationActions({ invitation, resend, revoke }: IInvitationActionsProps): JSX.Element {
  const t = useDirectoryText();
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
        aria-label={t("invitationsResendFor", { email: attributes.email })}
        onClick={handleResend}
      >
        <Send />
        {t("invitationsResend")}
      </Button>
      <ConfirmButton
        size="sm"
        variant="danger-ghost"
        tone="danger"
        disabled={revoke.isPending}
        aria-label={t("invitationsRevokeFor", { email: attributes.email })}
        title={t("invitationsRevokeTitle")}
        description={t("invitationsRevokeDescription", { email: attributes.email })}
        confirm={t("invitationsRevoke")}
        onConfirm={handleRevoke}
      >
        <Ban />
        {t("invitationsRevoke")}
      </ConfirmButton>
    </div>
  );
}
