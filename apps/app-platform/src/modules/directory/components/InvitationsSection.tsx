import { Alert, Button, PageSection } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import { errorText } from "../../../services/errorText.ts";
import { isHidden } from "../../../services/isHidden.ts";
import { InvitationsContent } from "./InvitationsContent.tsx";
import { usePendingInvitations } from "../hooks/usePendingInvitations.ts";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";

/**
 * The pending invitations of the organisation (`platform.manage_users`):
 * when each expires, sending the mail again and revoking. Without the
 * permission the platform answers 403 and the section is not shown.
 *
 * @returns The section, or nothing for a viewer the platform shows no invitations to.
 */
export function InvitationsSection(): JSX.Element | null {
  const { i18n } = useHost();
  const t = useDirectoryText();
  const invitations = usePendingInvitations();
  const rows = invitations.data?.pages.flatMap((page) => page.data) ?? [];
  if (invitations.isError && rows.length === 0 && isHidden(invitations.error)) return null;
  function handleMore(): void {
    void invitations.fetchNextPage();
  }
  return (
    <PageSection title={t.fixed("invitationsTitle")} description={t.fixed("invitationsDescription")}>
      <InvitationsContent invitations={invitations} rows={rows} />
      {invitations.isFetchNextPageError && (
        <Alert tone="danger" className="mt-3">
          {errorText(i18n, invitations.error)}
        </Alert>
      )}
      {invitations.hasNextPage && (
        <Button
          size="sm"
          variant="ghost"
          className="mt-3"
          disabled={invitations.isFetchingNextPage}
          onClick={handleMore}
        >
          {t.fixed("invitationsMore")}
        </Button>
      )}
    </PageSection>
  );
}
