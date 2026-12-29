import { Alert } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import { errorText } from "../../../services/errorText.ts";
import type { IInvitationsContentProps } from "../interfaces/IInvitationsContentProps.ts";
import { InvitationsTable } from "./InvitationsTable.tsx";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";

/**
 * The pending invitations, why they could not be read, or that there are none.
 *
 * @param props The query and the invitations read so far.
 * @returns The content of the section.
 */
export function InvitationsContent({ invitations, rows }: IInvitationsContentProps): JSX.Element {
  const { i18n } = useHost();
  const t = useDirectoryText();
  if (invitations.isError && rows.length === 0) {
    return <Alert tone="danger">{errorText(i18n, invitations.error)}</Alert>;
  }
  if (rows.length === 0) {
    return (
      <p className="text-fg-muted">
        {invitations.isPending ? i18n.fixed("common.loading") : t.fixed("invitationsNone")}
      </p>
    );
  }
  return <InvitationsTable rows={rows} />;
}
