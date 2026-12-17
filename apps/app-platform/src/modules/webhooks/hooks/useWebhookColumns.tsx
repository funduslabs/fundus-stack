import type { WebhookSubscription } from "@fundusstack/platform-sdk";
import { type IDataTableColumn, Link, TableCellText } from "@fundusstack/ui";
import { Link as RouterLink } from "@tanstack/react-router";
import { useHost } from "../../../hooks/useHost.ts";
import { EventTypeList } from "../components/EventTypeList.tsx";
import { WebhookStatusBadge } from "../components/WebhookStatusBadge.tsx";
import { webhookPathOf } from "../services/webhookPathOf.ts";

/**
 * The columns of the list of webhooks: the endpoint as a link to the
 * subscription with its description, the event types and the status.
 *
 * @returns The columns.
 */
export function useWebhookColumns(): IDataTableColumn<WebhookSubscription>[] {
  const { i18n } = useHost();
  return [
    {
      id: "endpoint",
      header: i18n.t("webhooks.columns.endpoint"),
      cell: (row) => (
        <TableCellText
          shouldTruncate
          title={
            <Link asChild>
              <RouterLink to={webhookPathOf(row.id)}>{row.url}</RouterLink>
            </Link>
          }
          description={row.description}
        />
      ),
    },
    {
      id: "eventTypes",
      header: i18n.t("webhooks.columns.eventTypes"),
      cell: (row) => <EventTypeList eventTypes={row.eventTypes} />,
    },
    {
      id: "status",
      header: i18n.t("webhooks.columns.status"),
      cell: (row) => <WebhookStatusBadge subscription={row} />,
    },
  ];
}
