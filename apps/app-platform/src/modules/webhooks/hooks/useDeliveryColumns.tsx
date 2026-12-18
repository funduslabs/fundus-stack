import type { IWebhookDelivery } from "@fundusstack/platform-sdk";
import type { IDataTableColumn } from "@fundusstack/ui";
import { useWebhooksText } from "./useWebhooksText.ts";
import { DeliveryEvent } from "../components/DeliveryEvent.tsx";
import { DeliveryResponse } from "../components/DeliveryResponse.tsx";
import { DeliveryStatus } from "../components/DeliveryStatus.tsx";
import type { IRedelivery } from "../interfaces/IRedelivery.ts";
import { RedeliverButton } from "../components/RedeliverButton.tsx";
import type { IWebhooksTranslate } from "../interfaces/IWebhooksTranslate.ts";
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
): IDataTableColumn<IWebhookDelivery>[] {
  const t = useWebhooksText();
  const formatTime = useFormatTime();
  return [
    {
      id: "event",
      header: t("columnsEvent"),
      cell: (row) => <DeliveryEvent delivery={row} />,
    },
    {
      id: "status",
      header: t("columnsStatus"),
      cell: (row) => <DeliveryStatus delivery={row} />,
    },
    {
      id: "attempts",
      header: t("columnsAttempts"),
      align: "end",
      cell: (row) => row.attempts ?? 0,
    },
    {
      id: "response",
      header: t("columnsResponse"),
      cell: (row) => <DeliveryResponse delivery={row} />,
    },
    ...timeColumns(t, formatTime),
    {
      id: "actions",
      header: <span className="sr-only">{t("columnsActions")}</span>,
      align: "end",
      cell: (row) => <RedeliverButton delivery={row} isActive={isActive} redelivery={redelivery} />,
    },
  ];
}

/**
 * The columns of when a delivery was last attempted and created.
 *
 * @param t The texts of the webhook screens.
 * @param formatTime Formats a timestamp.
 * @returns The columns.
 */
function timeColumns(
  t: IWebhooksTranslate,
  formatTime: (timestamp: string | null | undefined) => string,
): IDataTableColumn<IWebhookDelivery>[] {
  return [
    {
      id: "lastAttempt",
      header: t("columnsLastAttempt"),
      cell: (row) => formatTime(row.lastAttemptAt),
    },
    { id: "created", header: t("columnsCreated"), cell: (row) => formatTime(row.createdAt) },
  ];
}
