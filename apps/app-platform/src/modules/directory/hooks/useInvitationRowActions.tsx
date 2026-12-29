import type { IRowAction } from "@fundusstack/module-sdk/components";
import { Ban, Send } from "lucide-react";
import { useConfirmation } from "../../../hooks/useConfirmation.ts";
import type { IResourceObject } from "../../../interfaces/IResourceObject.ts";
import type { IRowActions } from "../../../interfaces/IRowActions.ts";
import type { IInvitationAttributes } from "../interfaces/IInvitationAttributes.ts";
import type { IInvitationsTableProps } from "../interfaces/IInvitationsTableProps.ts";
import { useDirectoryText } from "./useDirectoryText.ts";
import { useResendInvitation } from "./useResendInvitation.ts";
import { useRevokeInvitation } from "./useRevokeInvitation.ts";

/**
 * The menu of the pending invitations: resend the mail, or revoke the
 * invitation after a question; one of each at a time for the whole table.
 *
 * @param rows The invitations, for the address in the toasts.
 * @returns The menu and the question before revoking.
 */
export function useInvitationRowActions(
  rows: IInvitationsTableProps["rows"],
): IRowActions<IResourceObject<IInvitationAttributes>> {
  const t = useDirectoryText();
  const { confirmation, ask, close } = useConfirmation();
  const emailOf = (id: string): string => rows.find((row) => row.id === id)?.attributes.email ?? "";
  const resend = useResendInvitation(emailOf);
  const revoke = useRevokeInvitation(emailOf);
  const askFor = (id: string): void =>
    ask({
      title: t.fixed("invitationsRevokeTitle"),
      description: t("invitationsRevokeDescription", { email: emailOf(id) }),
      confirm: t.fixed("invitationsRevoke"),
      isDanger: true,
      run: () => revoke.mutate(id),
    });
  const getRowActions = ({ id }: IResourceObject<IInvitationAttributes>): readonly IRowAction[] => [
    {
      id: "resend",
      label: t.fixed("invitationsResend"),
      icon: <Send aria-hidden="true" />,
      isDisabled: resend.isPending,
      onSelect: () => resend.mutate(id),
    },
    {
      id: "revoke",
      label: t.fixed("invitationsRevoke"),
      icon: <Ban aria-hidden="true" />,
      variant: "danger",
      isDisabled: revoke.isPending,
      onSelect: () => askFor(id),
    },
  ];
  return { getRowActions, confirmation, close };
}
