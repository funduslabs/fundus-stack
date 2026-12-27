import { DataTable, EmptyState } from "@fundusstack/module-sdk/components";
import { Send } from "lucide-react";
import type { JSX } from "react";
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
  const columns = useDeliveryColumns(isActive, redelivery);
  return (
    <DataTable
      caption={t("deliveriesCaption")}
      columns={columns}
      rows={rows}
      getRowId={(row) => row.id}
      getRowLabel={(row) => `${row.eventType ?? row.id} ${formatTime(row.createdAt)}`}
      isLoading={isLoading}
      emptyState={
        <EmptyState
          icon={<Send />}
          title={t("deliveriesEmpty")}
          description={t("deliveriesEmptyDescription")}
        />
      }
    />
  );
}
