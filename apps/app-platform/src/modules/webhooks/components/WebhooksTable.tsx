import { useWebhookSubscriptions } from "@fundusstack/platform-sdk/react";
import { DataTable, EmptyState } from "@fundusstack/ui";
import { useNavigate } from "@tanstack/react-router";
import { Webhook } from "lucide-react";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import { LoadFailedAlert } from "./LoadFailedAlert.tsx";
import { LoadMoreButton } from "./LoadMoreButton.tsx";
import { useWebhookColumns } from "../hooks/useWebhookColumns.tsx";
import { webhookPathOf } from "../services/webhookPathOf.ts";

/**
 * The organization's webhook subscriptions, page by page, each row a way
 * to the subscription.
 *
 * @returns The table, or why it could not be read.
 */
export function WebhooksTable(): JSX.Element {
  const { i18n } = useHost();
  const navigate = useNavigate();
  const subscriptions = useWebhookSubscriptions();
  const columns = useWebhookColumns();
  return (
    <>
      {subscriptions.isError ? (
        <LoadFailedAlert
          title={i18n.t("webhooks.loadFailed")}
          error={subscriptions.error}
          onRetry={() => void subscriptions.refetch()}
        />
      ) : (
        <DataTable
          caption={i18n.t("webhooks.list")}
          columns={columns}
          rows={subscriptions.data?.pages.flatMap((page) => page.items) ?? []}
          getRowId={(row) => row.id}
          onRowClick={(row) => void navigate({ to: webhookPathOf(row.id) })}
          getRowLabel={(row) => row.url ?? row.id}
          isLoading={subscriptions.isPending}
          emptyState={
            <EmptyState
              icon={<Webhook />}
              title={i18n.t("webhooks.empty")}
              description={i18n.t("webhooks.emptyDescription")}
            />
          }
        />
      )}
      <LoadMoreButton
        hasNextPage={subscriptions.hasNextPage}
        isFetchingNextPage={subscriptions.isFetchingNextPage}
        onLoadMore={() => void subscriptions.fetchNextPage()}
      />
    </>
  );
}
