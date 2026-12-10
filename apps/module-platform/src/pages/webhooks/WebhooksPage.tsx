import { useRequestedAction } from "@funduslabs/module-sdk";
import type { WebhookSubscription } from "@funduslabs/platform-sdk";
import { useWebhookSubscriptions } from "@funduslabs/platform-sdk/react";
import {
  Alert,
  Button,
  Code,
  DataTable,
  type DataTableColumn,
  EmptyState,
  Link,
  Page,
  PageHeader,
  TableCellText,
} from "@funduslabs/ui";
import { Link as RouterLink, useNavigate } from "@tanstack/react-router";
import { Plus, Webhook } from "lucide-react";
import { useRef, useState } from "react";
import { useHost } from "../../host/HostContext.tsx";
import { NotFoundPage } from "../NotFoundPage.tsx";
import { CreateWebhookDialog } from "./CreateWebhookDialog.tsx";
import { MANAGE_WEBHOOKS } from "./manageWebhooks.ts";
import { WebhookSecretDialog } from "./WebhookSecretDialog.tsx";
import { WebhookStatusBadge } from "./WebhookStatusBadge.tsx";
import { webhookPath } from "./webhooksPath.ts";

/**
 * The organisation's webhook subscriptions (ADR G-0011 §8.6): endpoint,
 * event types and status, and adding one, whose signing secret is shown
 * once, also with the command menu (`?action=create`). Needs
 * `platform.manage_webhooks`; without it the page is not found.
 */
export function WebhooksPage() {
  const { session } = useHost();
  return session.permissions.includes(MANAGE_WEBHOOKS) ? <Webhooks /> : <NotFoundPage />;
}

function Webhooks() {
  const { i18n } = useHost();
  const navigate = useNavigate();
  const subscriptions = useWebhookSubscriptions();
  const [creating, setCreating] = useState(false);
  useRequestedAction("create", () => setCreating(true));
  const addButton = useRef<HTMLButtonElement>(null);
  const [created, setCreated] = useState<{ id: string; secret: string }>();
  const rows = subscriptions.data?.pages.flatMap((page) => page.items) ?? [];
  const columns: DataTableColumn<WebhookSubscription>[] = [
    {
      id: "endpoint",
      header: i18n.t("webhooks.columns.endpoint"),
      cell: (row) => (
        <TableCellText
          truncate
          title={
            <Link asChild>
              <RouterLink to={webhookPath(row.id)}>{row.url}</RouterLink>
            </Link>
          }
          description={row.description}
        />
      ),
    },
    {
      id: "eventTypes",
      header: i18n.t("webhooks.columns.eventTypes"),
      cell: (row) => (
        <span className="flex flex-wrap gap-1">
          {(row.eventTypes ?? []).map((eventType) => (
            <Code key={eventType}>{eventType}</Code>
          ))}
        </span>
      ),
    },
    {
      id: "status",
      header: i18n.t("webhooks.columns.status"),
      cell: (row) => <WebhookStatusBadge subscription={row} />,
    },
  ];
  const add = (
    <Button ref={addButton} variant="primary" onClick={() => setCreating(true)}>
      <Plus aria-hidden />
      {i18n.t("webhooks.add")}
    </Button>
  );
  return (
    <Page>
      <PageHeader
        title={i18n.t("webhooks.title")}
        description={i18n.t("webhooks.description")}
        actions={add}
      />
      {subscriptions.isError ? (
        <Alert
          tone="danger"
          title={i18n.t("webhooks.loadFailed")}
          actions={
            <Button size="sm" onClick={() => void subscriptions.refetch()}>
              {i18n.t("webhooks.retry")}
            </Button>
          }
        >
          {subscriptions.error.message}
        </Alert>
      ) : (
        <DataTable
          caption={i18n.t("webhooks.list")}
          columns={columns}
          rows={rows}
          getRowId={(row) => row.id}
          onRowClick={(row) => void navigate({ to: webhookPath(row.id) })}
          getRowLabel={(row) => row.url ?? row.id}
          loading={subscriptions.isPending}
          emptyState={
            <EmptyState
              icon={<Webhook />}
              title={i18n.t("webhooks.empty")}
              description={i18n.t("webhooks.emptyDescription")}
            />
          }
        />
      )}
      {subscriptions.hasNextPage && (
        <div className="mt-4 flex justify-center">
          <Button
            loading={subscriptions.isFetchingNextPage}
            onClick={() => void subscriptions.fetchNextPage()}
          >
            {i18n.t("webhooks.loadMore")}
          </Button>
        </div>
      )}
      <CreateWebhookDialog
        open={creating}
        onOpenChange={setCreating}
        returnFocusTo={addButton}
        onCreated={({ subscription, secret }) => {
          setCreating(false);
          setCreated({ id: subscription.id, secret });
        }}
      />
      <WebhookSecretDialog
        secret={created?.secret}
        onDone={() => {
          const id = created?.id;
          setCreated(undefined);
          if (id !== undefined) void navigate({ to: webhookPath(id) });
        }}
      />
    </Page>
  );
}
