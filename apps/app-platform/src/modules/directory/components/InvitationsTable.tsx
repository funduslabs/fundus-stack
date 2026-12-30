import { DataTable } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { ConfirmDialog } from "../../../components/ConfirmDialog.tsx";
import type { IInvitationsTableProps } from "../interfaces/IInvitationsTableProps.ts";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";
import { useInvitationColumns } from "../hooks/useInvitationColumns.tsx";
import { useInvitationRowActions } from "../hooks/useInvitationRowActions.tsx";

/**
 * The pending invitations with what each gives, when it was sent and
 * expires, and their actions; one change at a time for the whole table.
 *
 * @param props The invitations.
 * @returns The table.
 */
export function InvitationsTable({ rows, isLoading }: IInvitationsTableProps): JSX.Element {
  const t = useDirectoryText();
  const columns = useInvitationColumns();
  const { getRowActions, confirmation, close } = useInvitationRowActions(rows);
  return (
    <>
      <DataTable
        caption={t("invitationsTitle")}
        columns={columns}
        rows={rows}
        getRowId={(invitation) => invitation.id}
        getRowLabel={({ attributes }) => attributes.email}
        getRowActions={getRowActions}
        isLoading={isLoading}
        loadingRowCount={2}
      />
      <ConfirmDialog confirmation={confirmation} onClose={close} />
    </>
  );
}
