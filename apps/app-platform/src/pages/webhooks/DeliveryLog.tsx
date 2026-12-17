import { FundusError } from "@fundusstack/core";
import type { WebhookDelivery } from "@fundusstack/platform-sdk";
import {
  platformQueryKey,
  usePlatformClient,
  useWebhookDeliveries,
  valueOrThrow,
} from "@fundusstack/platform-sdk/react";
import {
  Alert,
  Badge,
  Button,
  Code,
  DataTable,
  type IDataTableColumn,
  EmptyState,
  PageSection,
  toast,
} from "@fundusstack/ui";
import { useQueryClient } from "@tanstack/react-query";
import { Send } from "lucide-react";
import { useEffect, useState } from "react";
import { useHost } from "../../providers/HostProvider.tsx";
import { formatTime } from "./formatTime.ts";

/** How often the log is read again while a delivery is still on its way, and otherwise. */
const REFRESH_MS = { inFlight: 5_000, idle: 30_000 } as const;

/** Tones of the delivery states. */
const TONES = { pending: "info", succeeded: "success", failed: "warning", dead: "danger" } as const;

/** States that still change: a pending delivery is sent, a failed one tried again. */
function isInFlight(status: string | undefined): boolean {
  return status === "pending" || status === "failed";
}

/**
 * The delivery log of one subscription: the deliveries the platform keeps
 * (30 days by default), newest first, with status, attempts and the last
 * response, read again every few seconds while one is pending or failed and
 * now and then otherwise. Each delivery can be
 * delivered again while the subscription is active.
 */
export function DeliveryLog({ subscriptionId, active }: { subscriptionId: string; active: boolean }) {
  const { i18n } = useHost();
  const { client, tenantId, principalId } = usePlatformClient();
  const scope = { tenantId, principalId };
  const queryClient = useQueryClient();
  const deliveries = useWebhookDeliveries({ filter: { subscription: [subscriptionId] } });
  const rows = deliveries.data?.pages.flatMap((page) => page.items) ?? [];
  const inFlight = rows.some((row) => isInFlight(row.status));
  const { refetch, isFetchingNextPage } = deliveries;
  useEffect(() => {
    const poll = () => {
      // Never cancels a page that "Load more" is reading.
      if (!isFetchingNextPage) void refetch({ cancelRefetch: false });
      // The worker may disable the subscription after failures; its status shows that.
      void queryClient.invalidateQueries({
        queryKey: platformQueryKey({ tenantId, principalId }, "webhookSubscriptions", "get", subscriptionId),
      });
    };
    const interval = setInterval(poll, inFlight ? REFRESH_MS.inFlight : REFRESH_MS.idle);
    return () => clearInterval(interval);
  }, [inFlight, refetch, isFetchingNextPage, queryClient, tenantId, principalId, subscriptionId]);
  // Deliveries being redelivered, each at most once at a time.
  const [redelivering, setRedelivering] = useState<ReadonlySet<string>>(new Set());
  const redeliver = async (deliveryId: string) => {
    if (redelivering.has(deliveryId)) return;
    setRedelivering((ids) => new Set(ids).add(deliveryId));
    try {
      await client.webhookDeliveries
        .redeliver(deliveryId, { idempotencyKey: crypto.randomUUID() })
        .then(valueOrThrow);
      toast(i18n.t("webhooks.deliveries.redelivered"), { variant: "success" });
      // Without cancelling a page that "Load more" is reading.
      void queryClient.invalidateQueries(
        { queryKey: platformQueryKey(scope, "webhookDeliveries") },
        { cancelRefetch: false },
      );
    } catch (error) {
      if (error instanceof FundusError && error.code === "subscription_disabled") {
        toast(i18n.t("webhooks.deliveries.redeliverDisabled"), { variant: "error" });
        void queryClient.invalidateQueries({ queryKey: platformQueryKey(scope, "webhookSubscriptions") });
      } else {
        const description = error instanceof Error ? error.message : String(error);
        toast(i18n.t("webhooks.deliveries.redeliverFailed"), { description, variant: "error" });
      }
    } finally {
      setRedelivering((ids) => {
        const next = new Set(ids);
        next.delete(deliveryId);
        return next;
      });
    }
  };
  const columns: IDataTableColumn<WebhookDelivery>[] = [
    {
      id: "event",
      header: i18n.t("webhooks.columns.event"),
      cell: (row) => (
        <span className="flex flex-col items-start gap-1">
          <Code>{row.eventType}</Code>
          {row.redeliveryOf !== null && <Badge>{i18n.t("webhooks.deliveries.redelivery")}</Badge>}
        </span>
      ),
    },
    {
      id: "status",
      header: i18n.t("webhooks.columns.status"),
      cell: (row) => (
        <span className="flex flex-col items-start gap-1">
          {row.status !== undefined && (
            // Only deliveries still on their way move: pending pings, failed ticks until the next attempt.
            <Badge tone={TONES[row.status]} hasDot isAnimated={isInFlight(row.status)}>
              {i18n.t(`webhooks.deliveries.status.${row.status}`)}
            </Badge>
          )}
          {row.status === "failed" && row.nextAttemptAt !== undefined && row.nextAttemptAt !== null && (
            <span className="text-sm text-fg-muted">
              {i18n.t("webhooks.deliveries.nextAttempt", { time: formatTime(i18n, row.nextAttemptAt) })}
            </span>
          )}
        </span>
      ),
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
      cell: (row) =>
        row.responseStatus === null || row.responseStatus === undefined ? (
          <span className="text-fg-muted">
            {(row.attempts ?? 0) > 0 ? i18n.t("webhooks.deliveries.noResponse") : i18n.t("webhooks.never")}
          </span>
        ) : (
          <Code>{row.responseStatus}</Code>
        ),
    },
    {
      id: "lastAttempt",
      header: i18n.t("webhooks.columns.lastAttempt"),
      cell: (row) => formatTime(i18n, row.lastAttemptAt),
    },
    {
      id: "created",
      header: i18n.t("webhooks.columns.created"),
      cell: (row) => formatTime(i18n, row.createdAt),
    },
    {
      id: "actions",
      header: <span className="sr-only">{i18n.t("webhooks.columns.actions")}</span>,
      align: "end",
      cell: (row) => (
        <Button
          size="sm"
          // The visible label first, then which delivery (WCAG 2.5.3).
          aria-label={i18n.t("webhooks.deliveries.redeliverLabel", {
            event: row.eventType,
            time: formatTime(i18n, row.createdAt),
          })}
          disabled={!active || redelivering.has(row.id)}
          isLoading={redelivering.has(row.id)}
          title={active ? undefined : i18n.t("webhooks.deliveries.redeliverDisabled")}
          onClick={() => void redeliver(row.id)}
        >
          <Send aria-hidden />
          {i18n.t("webhooks.deliveries.redeliver")}
        </Button>
      ),
    },
  ];
  return (
    <PageSection
      title={i18n.t("webhooks.deliveries.title")}
      description={i18n.t("webhooks.deliveries.description")}
    >
      {deliveries.isError ? (
        <Alert
          tone="danger"
          title={i18n.t("webhooks.deliveries.loadFailed")}
          actions={
            <Button size="sm" onClick={() => void deliveries.refetch()}>
              {i18n.t("webhooks.retry")}
            </Button>
          }
        >
          {deliveries.error.message}
        </Alert>
      ) : (
        <DataTable
          caption={i18n.t("webhooks.deliveries.caption")}
          columns={columns}
          rows={rows}
          getRowId={(row) => row.id}
          getRowLabel={(row) => `${row.eventType ?? row.id} ${formatTime(i18n, row.createdAt)}`}
          isLoading={deliveries.isPending}
          emptyState={
            <EmptyState
              icon={<Send />}
              title={i18n.t("webhooks.deliveries.empty")}
              description={i18n.t("webhooks.deliveries.emptyDescription")}
            />
          }
        />
      )}
      {deliveries.hasNextPage && (
        <div className="mt-4 flex justify-center">
          <Button isLoading={deliveries.isFetchingNextPage} onClick={() => void deliveries.fetchNextPage()}>
            {i18n.t("webhooks.loadMore")}
          </Button>
        </div>
      )}
    </PageSection>
  );
}
