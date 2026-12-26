import type { IApplication } from "@fundusstack/platform-sdk";
import type { IDataTableColumn } from "@fundusstack/module-sdk/components";
import { useHost } from "../../../hooks/useHost.ts";
import { formatTimestamp } from "../../../services/formatTimestamp.ts";
import { ApplicationActionButton } from "../components/ApplicationActionButton.tsx";
import { ApplicationLastUse } from "../components/ApplicationLastUse.tsx";
import { ApplicationName } from "../components/ApplicationName.tsx";
import { ApplicationStatusBadge } from "../components/ApplicationStatusBadge.tsx";
import { useRegistryText } from "./useRegistryText.ts";

/**
 * The columns of the applications: name with client id and redirect hosts,
 * status, registration, last use and the button that blocks or unblocks.
 *
 * @param onAction Asks before the block or unblock of an application.
 * @returns The columns.
 */
export function useApplicationColumns(
  onAction: (application: IApplication) => void,
): IDataTableColumn<IApplication>[] {
  const t = useRegistryText();
  const { i18n } = useHost();
  const { language } = i18n;
  return [
    {
      id: "clientName",
      header: t("applicationsName"),
      isSortable: true,
      cell: (application) => <ApplicationName application={application} />,
    },
    {
      id: "status",
      header: t("applicationsStatus"),
      cell: (application) => <ApplicationStatusBadge status={application.status} />,
    },
    {
      id: "registeredAt",
      header: t("applicationsRegisteredAt"),
      isSortable: true,
      cell: (application) => (
        <span className="text-fg-muted">{formatTimestamp(language, application.registeredAt)}</span>
      ),
    },
    {
      id: "lastUsedAt",
      header: t("applicationsLastUsedAt"),
      isSortable: true,
      cell: ({ lastUsedAt }) => <ApplicationLastUse lastUsedAt={lastUsedAt} />,
    },
    {
      id: "actions",
      header: <span className="sr-only">{t("applicationsActions")}</span>,
      align: "end",
      cell: (application) => <ApplicationActionButton application={application} onClick={onAction} />,
    },
  ];
}
