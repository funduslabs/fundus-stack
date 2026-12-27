import { Alert, DataTable, PageSection } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { errorText } from "../../../services/errorText.ts";
import { useHost } from "../../../hooks/useHost.ts";
import { useIdentityText } from "../hooks/useIdentityText.ts";
import { useOwnSessions } from "../hooks/useOwnSessions.ts";
import { useSessionColumns } from "../hooks/useSessionColumns.tsx";

/**
 * The browsers the user is signed in with, the most recently active first;
 * the user signs out any but this one.
 *
 * @returns The section with the sessions.
 */
export function SessionsSection(): JSX.Element {
  const t = useIdentityText();
  const { i18n } = useHost();
  const sessions = useOwnSessions();
  const columns = useSessionColumns();
  return (
    <PageSection title={t("sessionsTitle")} description={t("sessionsDescription")}>
      {sessions.isError ? (
        <Alert tone="danger">{errorText(i18n, sessions.error)}</Alert>
      ) : (
        <DataTable
          columns={columns}
          rows={sessions.data ?? []}
          getRowId={(session) => session.id}
          caption={t("sessionsTitle")}
          isLoading={sessions.isPending}
          emptyState={t("sessionsEmpty")}
        />
      )}
    </PageSection>
  );
}
