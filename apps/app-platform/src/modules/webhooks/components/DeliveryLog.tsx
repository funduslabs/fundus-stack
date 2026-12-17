import { useWebhookDeliveries } from "@fundusstack/platform-sdk/react";
import { PageSection } from "@fundusstack/ui";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import { DeliveryTable } from "./DeliveryTable.tsx";
import type { IDeliveryLogProps } from "../interfaces/IDeliveryLogProps.ts";
import { LoadFailedAlert } from "./LoadFailedAlert.tsx";
import { LoadMoreButton } from "./LoadMoreButton.tsx";
import { isInFlight } from "../services/isInFlight.ts";
import { useDeliveryPolling } from "../hooks/useDeliveryPolling.ts";
import { useRedeliver } from "../hooks/useRedeliver.ts";

/**
 * The delivery log of one subscription: the deliveries the platform keeps
 * (30 days by default), newest first, with status, attempts and the last
 * response, read again every few seconds while one is pending or failed and
 * now and then otherwise. Each delivery can be delivered again while the
 * subscription is active.
 *
 * @param props The subscription and whether it is active.
 * @returns The section.
 */
export function DeliveryLog({ subscriptionId, isActive }: IDeliveryLogProps): JSX.Element {
  const { i18n } = useHost();
  const deliveries = useWebhookDeliveries({ filter: { subscription: [subscriptionId] } });
  const rows = deliveries.data?.pages.flatMap((page) => page.items) ?? [];
  const { refetch, isFetchingNextPage } = deliveries;
  // Deliveries being redelivered, each at most once at a time.
  const redelivery = useRedeliver();
  const isAnyInFlight = rows.some((row) => isInFlight(row.status));
  useDeliveryPolling({ subscriptionId, isInFlight: isAnyInFlight, isFetchingNextPage, refetch });
  return (
    <PageSection
      title={i18n.t("webhooks.deliveries.title")}
      description={i18n.t("webhooks.deliveries.description")}
    >
      {deliveries.isError ? (
        <LoadFailedAlert
          title={i18n.t("webhooks.deliveries.loadFailed")}
          error={deliveries.error}
          onRetry={() => void deliveries.refetch()}
        />
      ) : (
        <DeliveryTable
          rows={rows}
          isLoading={deliveries.isPending}
          isActive={isActive}
          redelivery={redelivery}
        />
      )}
      <LoadMoreButton
        hasNextPage={deliveries.hasNextPage}
        isFetchingNextPage={isFetchingNextPage}
        onLoadMore={() => void deliveries.fetchNextPage()}
      />
    </PageSection>
  );
}
