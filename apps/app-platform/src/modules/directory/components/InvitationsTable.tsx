import { DataTable } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { ConfirmDialog } from "../../../components/ConfirmDialog.tsx";
import { useHost } from "../../../hooks/useHost.ts";
import { formatDateTime } from "../../../services/formatDateTime.ts";
import type { IInvitationsTableProps } from "../interfaces/IInvitationsTableProps.ts";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";
import { useInvitationRowActions } from "../hooks/useInvitationRowActions.tsx";

/**
 * The pending invitations with when each was sent and expires, and their
 * actions; one change at a time for the whole table.
 *
 * @param props The invitations.
 * @returns The table.
 */
export function InvitationsTable({ rows }: IInvitationsTableProps): JSX.Element {
  const { i18n } = useHost();
  const t = useDirectoryText();
  const { getRowActions, confirmation, close } = useInvitationRowActions(rows);
  return (
    <>
      <DataTable
        caption={t("invitationsTitle")}
        columns={[
          {
            id: "email",
            header: t.fixed("invitationsEmail"),
            className: "font-medium",
            cell: ({ attributes }) => attributes.email,
          },
          {
            id: "createdAt",
            header: t.fixed("invitationsInvitedAt"),
            className: "text-fg-muted",
            cell: ({ attributes }) => formatDateTime(i18n.language, attributes.createdAt),
          },
          {
            id: "expiresAt",
            header: t.fixed("invitationsExpiresAt"),
            className: "text-fg-muted",
            cell: ({ attributes }) => formatDateTime(i18n.language, attributes.expiresAt),
          },
        ]}
        rows={rows}
        getRowId={(invitation) => invitation.id}
        getRowLabel={({ attributes }) => attributes.email}
        getRowActions={getRowActions}
      />
      <ConfirmDialog confirmation={confirmation} onClose={close} />
    </>
  );
}
