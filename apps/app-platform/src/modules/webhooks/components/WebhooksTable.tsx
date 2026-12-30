import { DataTable, EmptyState } from "@fundusstack/module-sdk/components";
import { useNavigate } from "@tanstack/react-router";
import { Webhook } from "lucide-react";
import type { JSX } from "react";
import { useWebhooks } from "../hooks/useWebhooks.ts";
import { useWebhooksText } from "../hooks/useWebhooksText.ts";
import { LoadFailedAlert } from "./LoadFailedAlert.tsx";
import { LoadMoreButton } from "./LoadMoreButton.tsx";
import { useWebhookColumns } from "../hooks/useWebhookColumns.tsx";
import { useWebhookRowActions } from "../hooks/useWebhookRowActions.tsx";
import { WebhookRowDialogs } from "./WebhookRowDialogs.tsx";
import { webhookPathOf } from "../services/webhookPathOf.ts";

/**
 * The organization's webhook subscriptions, page by page, each row a way
 * to the subscription.
 *
 * @returns The table, or why it could not be read.
 */
export function WebhooksTable(): JSX.Element {
  const t = useWebhooksText();
  const navigate = useNavigate();
  const subscriptions = useWebhooks();
  const columns = useWebhookColumns();
  const actions = useWebhookRowActions();
  const emptyState = (
    <EmptyState icon={<Webhook />} title={t.fixed("empty")} description={t.fixed("emptyDescription")} />
  );
  return (
    <>
      {subscriptions.isError ? (
        <LoadFailedAlert
          title={t.fixed("loadFailed")}
          error={subscriptions.error}
          onRetry={() => void subscriptions.refetch()}
        />
      ) : (
        <DataTable
          caption={t("list")}
          columns={columns}
          rows={subscriptions.data?.pages.flatMap((page) => page.items) ?? []}
          getRowId={(row) => row.id}
          onRowClick={(row) => void navigate({ to: webhookPathOf(row.id) })}
          getRowActions={actions.getRowActions}
          getRowLabel={(row) => row.url ?? row.id}
          isLoading={subscriptions.isPending}
          emptyState={emptyState}
        />
      )}
      <LoadMoreButton
        hasNextPage={subscriptions.hasNextPage}
        isFetchingNextPage={subscriptions.isFetchingNextPage}
        onLoadMore={() => void subscriptions.fetchNextPage()}
      />
      <WebhookRowDialogs actions={actions} />
    </>
  );
}
