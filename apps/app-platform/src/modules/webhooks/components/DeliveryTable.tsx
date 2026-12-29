import type { IWebhookDelivery } from "@fundusstack/platform-sdk";
import { DataTable, EmptyState, type IRowAction } from "@fundusstack/module-sdk/components";
import { Send } from "lucide-react";
import type { JSX } from "react";
import { PLATFORM_FEATURES } from "../../../constants/PLATFORM_FEATURES.ts";
import { useIsFeatureOff } from "../../../hooks/useIsFeatureOff.ts";
import { useWebhooksText } from "../hooks/useWebhooksText.ts";
import type { IDeliveryTableProps } from "../interfaces/IDeliveryTableProps.ts";
import { useDeliveryColumns } from "../hooks/useDeliveryColumns.tsx";
import { useFormatTime } from "../hooks/useFormatTime.ts";

/**
 * The deliveries of a subscription, each with a way to deliver it again.
 *
 * @param props The deliveries, whether they are being read, whether the subscription is active
 *   and the redelivery.
 * @returns The table.
 */
export function DeliveryTable({ rows, isLoading, isActive, redelivery }: IDeliveryTableProps): JSX.Element {
  const t = useWebhooksText();
  const formatTime = useFormatTime();
  const columns = useDeliveryColumns();
  const isOff = useIsFeatureOff(PLATFORM_FEATURES.addWebhooks);
  const getRowActions = ({ id }: IWebhookDelivery): readonly IRowAction[] => [
    {
      id: "redeliver",
      label: t.fixed("deliveriesRedeliver"),
      icon: <Send aria-hidden="true" />,
      isDisabled: !isActive || redelivery.redelivering.has(id),
      onSelect: () => redelivery.redeliver(id),
    },
  ];
  return (
    <DataTable
      caption={t("deliveriesCaption")}
      columns={columns}
      rows={rows}
      getRowId={(row) => row.id}
      getRowLabel={(row) => `${row.eventType ?? row.id} ${formatTime(row.createdAt)}`}
      getRowActions={isOff ? undefined : getRowActions}
      isLoading={isLoading}
      emptyState={
        <EmptyState
          icon={<Send />}
          title={t.fixed("deliveriesEmpty")}
          description={t.fixed("deliveriesEmptyDescription")}
        />
      }
    />
  );
}
