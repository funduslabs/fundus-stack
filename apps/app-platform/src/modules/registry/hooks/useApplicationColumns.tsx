import type { IApplication } from "@fundusstack/platform-sdk";
import { Code, type IDataTableColumn } from "@fundusstack/module-sdk/components";
import { useHost } from "../../../hooks/useHost.ts";
import { formatTimestamp } from "../../../services/formatTimestamp.ts";
import { ApplicationLastUse } from "../components/ApplicationLastUse.tsx";
import { ApplicationRedirects } from "../components/ApplicationRedirects.tsx";
import { ApplicationStatusBadge } from "../components/ApplicationStatusBadge.tsx";
import type { IRegistryTranslate } from "../interfaces/IRegistryTranslate.ts";
import { useRegistryText } from "./useRegistryText.ts";

/**
 * The columns of the applications: name, client id, redirect hosts,
 * status, registration and last use.
 *
 * @returns The columns.
 */
export function useApplicationColumns(): IDataTableColumn<IApplication>[] {
  const t = useRegistryText();
  const { language } = useHost().i18n;
  return [
    ...identityColumnsOf(t),
    {
      id: "status",
      skeleton: "badge",
      header: t.fixed("applicationsStatus"),
      cell: (application) => <ApplicationStatusBadge status={application.status} />,
    },
    {
      id: "registeredAt",
      header: t.fixed("applicationsRegisteredAt"),
      isSortable: true,
      cell: ({ registeredAt }) => (
        <span className="text-fg-muted">{formatTimestamp(language, registeredAt)}</span>
      ),
    },
    {
      id: "lastUsedAt",
      header: t.fixed("applicationsLastUsedAt"),
      isSortable: true,
      cell: ({ lastUsedAt }) => <ApplicationLastUse lastUsedAt={lastUsedAt} />,
    },
  ];
}

/** What tells applications apart: the name anyone can choose, the client id and the redirect hosts. */
function identityColumnsOf(t: IRegistryTranslate): IDataTableColumn<IApplication>[] {
  return [
    {
      id: "clientName",
      header: t.fixed("applicationsName"),
      isSortable: true,
      cell: (application) => <span className="font-medium">{application.clientName ?? application.id}</span>,
    },
    {
      id: "clientId",
      skeleton: "code",
      header: t.fixed("applicationsClientIdHeader"),
      cell: ({ id }) => <Code className="whitespace-nowrap">{id}</Code>,
    },
    {
      id: "redirects",
      header: t.fixed("applicationsRedirectsHeader"),
      cell: (application) => <ApplicationRedirects application={application} />,
    },
  ];
}
