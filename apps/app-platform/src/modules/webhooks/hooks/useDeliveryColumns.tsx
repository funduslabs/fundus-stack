import type { IWebhookDelivery } from "@fundusstack/platform-sdk";
import type { IDataTableColumn } from "@fundusstack/module-sdk/components";
import { useWebhooksText } from "./useWebhooksText.ts";
import { DeliveryEvent } from "../components/DeliveryEvent.tsx";
import { DeliveryResponse } from "../components/DeliveryResponse.tsx";
import { DeliveryStatus } from "../components/DeliveryStatus.tsx";
import type { IWebhooksTranslate } from "../interfaces/IWebhooksTranslate.ts";
import { useFormatTime } from "./useFormatTime.ts";

/**
 * The columns of the delivery log: event, state, attempts, response, last
 * attempt and creation.
 *
 * @returns The columns.
 */
export function useDeliveryColumns(): IDataTableColumn<IWebhookDelivery>[] {
  const t = useWebhooksText();
  const formatTime = useFormatTime();
  return [
    {
      id: "event",
      skeleton: "code",
      header: t.fixed("columnsEvent"),
      cell: (row) => <DeliveryEvent delivery={row} />,
    },
    {
      id: "status",
      skeleton: "badge",
      header: t.fixed("columnsStatus"),
      cell: (row) => <DeliveryStatus delivery={row} />,
    },
    {
      id: "attempts",
      skeleton: "number",
      header: t.fixed("columnsAttempts"),
      align: "end",
      cell: (row) => row.attempts ?? 0,
    },
    {
      id: "response",
      header: t.fixed("columnsResponse"),
      cell: (row) => <DeliveryResponse delivery={row} />,
    },
    ...timeColumns(t, formatTime),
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
      header: t.fixed("columnsLastAttempt"),
      cell: (row) => formatTime(row.lastAttemptAt),
    },
    { id: "created", header: t.fixed("columnsCreated"), cell: (row) => formatTime(row.createdAt) },
  ];
}
