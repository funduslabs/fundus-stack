import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import { formatDateTime } from "../../../services/formatDateTime.ts";
import type { IInvitationsTableProps } from "../interfaces/IInvitationsTableProps.ts";
import { InvitationActions } from "./InvitationActions.tsx";
import { useResendInvitation } from "../hooks/useResendInvitation.ts";
import { useRevokeInvitation } from "../hooks/useRevokeInvitation.ts";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";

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
  const emailOf = (id: string): string => rows.find((row) => row.id === id)?.attributes.email ?? "";
  const resend = useResendInvitation(emailOf);
  const revoke = useRevokeInvitation(emailOf);
  return (
    <Table>
      <TableCaption className="sr-only">{t("invitationsTitle")}</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>{t("invitationsEmail")}</TableHead>
          <TableHead>{t("invitationsInvitedAt")}</TableHead>
          <TableHead>{t("invitationsExpiresAt")}</TableHead>
          <TableHead className="text-end">{i18n.t("common.actions")}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((invitation) => (
          <TableRow key={invitation.id}>
            <TableCell className="font-medium">{invitation.attributes.email}</TableCell>
            <TableCell className="text-fg-muted">
              {formatDateTime(i18n.language, invitation.attributes.createdAt)}
            </TableCell>
            <TableCell className="text-fg-muted">
              {formatDateTime(i18n.language, invitation.attributes.expiresAt)}
            </TableCell>
            <TableCell className="text-end">
              <InvitationActions invitation={invitation} resend={resend} revoke={revoke} />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
