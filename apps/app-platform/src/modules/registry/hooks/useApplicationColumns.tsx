import type { Application } from "@fundusstack/platform-sdk";
import type { IDataTableColumn } from "@fundusstack/ui";
import { useHost } from "../../../hooks/useHost.ts";
import { formatTimestamp } from "../../../services/formatTimestamp.ts";
import { ApplicationActionButton } from "../components/ApplicationActionButton.tsx";
import { ApplicationLastUse } from "../components/ApplicationLastUse.tsx";
import { ApplicationName } from "../components/ApplicationName.tsx";
import { ApplicationStatusBadge } from "../components/ApplicationStatusBadge.tsx";

/**
 * The columns of the applications: name with client id and redirect hosts,
 * status, registration, last use and the button that blocks or unblocks.
 *
 * @param onAction Asks before the block or unblock of an application.
 * @returns The columns.
 */
export function useApplicationColumns(
  onAction: (application: Application) => void,
): IDataTableColumn<Application>[] {
  const { i18n } = useHost();
  const { language } = i18n;
  return [
    {
      id: "clientName",
      header: i18n.t("applications.name"),
      isSortable: true,
      cell: (application) => <ApplicationName application={application} />,
    },
    {
      id: "status",
      header: i18n.t("applications.status"),
      cell: (application) => <ApplicationStatusBadge status={application.status} />,
    },
    {
      id: "registeredAt",
      header: i18n.t("applications.registeredAt"),
      isSortable: true,
      cell: (application) => (
        <span className="text-fg-muted">{formatTimestamp(language, application.registeredAt)}</span>
      ),
    },
    {
      id: "lastUsedAt",
      header: i18n.t("applications.lastUsedAt"),
      isSortable: true,
      cell: ({ lastUsedAt }) => <ApplicationLastUse lastUsedAt={lastUsedAt} />,
    },
    {
      id: "actions",
      header: <span className="sr-only">{i18n.t("applications.actions")}</span>,
      align: "end",
      cell: (application) => <ApplicationActionButton application={application} onClick={onAction} />,
    },
  ];
}
