import type { IWebhookDelivery } from "@fundusstack/platform-sdk";
import type { IDataTableColumn } from "@fundusstack/module-sdk/components";
import { useWebhooksText } from "./useWebhooksText.ts";
import { DeliveryEvent } from "../components/DeliveryEvent.tsx";
import { DeliveryResponse } from "../components/DeliveryResponse.tsx";
import { DeliveryStatus } from "../components/DeliveryStatus.tsx";
import type { IRedelivery } from "../interfaces/IRedelivery.ts";
import { RedeliverButton } from "../components/RedeliverButton.tsx";
import type { IWebhooksTranslate } from "../interfaces/IWebhooksTranslate.ts";
import { useFormatTime } from "./useFormatTime.ts";
import { PLATFORM_FEATURES } from "../../../constants/PLATFORM_FEATURES.ts";
import { useIsFeatureOff } from "../../../hooks/useIsFeatureOff.ts";

/**
 * The columns of the delivery log: event, state, attempts, response, last
 * attempt, creation and, unless webhooks are off, the redelivery of each delivery.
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
  const isOff = useIsFeatureOff(PLATFORM_FEATURES.addWebhooks);
  const actions: IDataTableColumn<IWebhookDelivery> = {
    id: "actions",
    header: <span className="sr-only">{t("columnsActions")}</span>,
    align: "end",
    cell: (row) => <RedeliverButton delivery={row} isActive={isActive} redelivery={redelivery} />,
  };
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
    ...(isOff ? [] : [actions]),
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
