import type { IApplication } from "@fundusstack/platform-sdk";
import type { IDataTableColumn } from "@fundusstack/module-sdk/components";
import { useHost } from "../../../hooks/useHost.ts";
import { formatTimestamp } from "../../../services/formatTimestamp.ts";
import { ApplicationLastUse } from "../components/ApplicationLastUse.tsx";
import { ApplicationName } from "../components/ApplicationName.tsx";
import { ApplicationStatusBadge } from "../components/ApplicationStatusBadge.tsx";
import { useRegistryText } from "./useRegistryText.ts";

/**
 * The columns of the applications: name with client id and redirect hosts,
 * status, registration and last use.
 *
 * @returns The columns.
 */
export function useApplicationColumns(): IDataTableColumn<IApplication>[] {
  const t = useRegistryText();
  const { i18n } = useHost();
  const { language } = i18n;
  return [
    {
      id: "clientName",
      header: t.fixed("applicationsName"),
      isSortable: true,
      cell: (application) => <ApplicationName application={application} />,
    },
    {
      id: "status",
      header: t.fixed("applicationsStatus"),
      cell: (application) => <ApplicationStatusBadge status={application.status} />,
    },
    {
      id: "registeredAt",
      header: t.fixed("applicationsRegisteredAt"),
      isSortable: true,
      cell: (application) => (
        <span className="text-fg-muted">{formatTimestamp(language, application.registeredAt)}</span>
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
