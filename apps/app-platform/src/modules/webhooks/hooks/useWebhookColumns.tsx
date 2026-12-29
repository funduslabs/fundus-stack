import type { IWebhookSubscription } from "@fundusstack/platform-sdk";
import { type IDataTableColumn, Link, TableCellText } from "@fundusstack/module-sdk/components";
import { Link as RouterLink } from "@tanstack/react-router";
import { useWebhooksText } from "./useWebhooksText.ts";
import { EventTypeList } from "../components/EventTypeList.tsx";
import { WebhookStatusBadge } from "../components/WebhookStatusBadge.tsx";
import { webhookPathOf } from "../services/webhookPathOf.ts";

/**
 * The columns of the list of webhooks: the endpoint as a link to the
 * subscription with its description, the event types and the status.
 *
 * @returns The columns.
 */
export function useWebhookColumns(): IDataTableColumn<IWebhookSubscription>[] {
  const t = useWebhooksText();
  return [
    {
      id: "endpoint",
      header: t.fixed("columnsEndpoint"),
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
      header: t.fixed("columnsEventTypes"),
      cell: (row) => <EventTypeList eventTypes={row.eventTypes} />,
    },
    {
      id: "status",
      header: t.fixed("columnsStatus"),
      cell: (row) => <WebhookStatusBadge subscription={row} />,
    },
  ];
}
