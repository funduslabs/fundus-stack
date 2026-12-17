import type { WebhookDelivery } from "@fundusstack/platform-sdk";
import type { IDataTableColumn } from "@fundusstack/ui";
import { useHost } from "../../../hooks/useHost.ts";
import { DeliveryEvent } from "../components/DeliveryEvent.tsx";
import { DeliveryResponse } from "../components/DeliveryResponse.tsx";
import { DeliveryStatus } from "../components/DeliveryStatus.tsx";
import type { IRedelivery } from "../interfaces/IRedelivery.ts";
import { RedeliverButton } from "../components/RedeliverButton.tsx";
import type { IHostI18n } from "../../../interfaces/IHostI18n.ts";
import { useFormatTime } from "./useFormatTime.ts";

/**
 * The columns of the delivery log: event, state, attempts, response, last
 * attempt, creation and the redelivery of each delivery.
 *
 * @param isActive Whether the subscription is active; only an active one redelivers.
 * @param redelivery The deliveries being redelivered, and what redelivers one.
 * @returns The columns.
 */
export function useDeliveryColumns(
  isActive: boolean,
  redelivery: IRedelivery,
): IDataTableColumn<WebhookDelivery>[] {
  const { i18n } = useHost();
  const formatTime = useFormatTime();
  return [
    {
      id: "event",
      header: i18n.t("webhooks.columns.event"),
      cell: (row) => <DeliveryEvent delivery={row} />,
    },
    {
      id: "status",
      header: i18n.t("webhooks.columns.status"),
      cell: (row) => <DeliveryStatus delivery={row} />,
    },
    {
      id: "attempts",
      header: i18n.t("webhooks.columns.attempts"),
      align: "end",
      cell: (row) => row.attempts ?? 0,
    },
    {
      id: "response",
      header: i18n.t("webhooks.columns.response"),
      cell: (row) => <DeliveryResponse delivery={row} />,
    },
    ...timeColumns(i18n, formatTime),
    {
      id: "actions",
      header: <span className="sr-only">{i18n.t("webhooks.columns.actions")}</span>,
      align: "end",
      cell: (row) => <RedeliverButton delivery={row} isActive={isActive} redelivery={redelivery} />,
    },
  ];
}

/**
 * The columns of when a delivery was last attempted and created.
 *
 * @param i18n The host's texts.
 * @param formatTime Formats a timestamp.
 * @returns The columns.
 */
function timeColumns(
  i18n: IHostI18n,
  formatTime: (timestamp: string | null | undefined) => string,
): IDataTableColumn<WebhookDelivery>[] {
  return [
    {
      id: "lastAttempt",
      header: i18n.t("webhooks.columns.lastAttempt"),
      cell: (row) => formatTime(row.lastAttemptAt),
    },
    { id: "created", header: i18n.t("webhooks.columns.created"), cell: (row) => formatTime(row.createdAt) },
  ];
}
