import { FundusError } from "@fundusstack/core";
import type { VersionedWebhookSubscription } from "@fundusstack/platform-sdk";
import {
  platformQueryKey,
  usePlatformClient,
  useWebhookSubscription,
  valueOrThrow,
} from "@fundusstack/platform-sdk/react";
import {
  Alert,
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Button,
  Card,
  CardContent,
  CardHeader,
  Code,
  DescriptionList,
  EmptyState,
  Page,
  PageHeader,
  type IPageHeaderProps,
  Skeleton,
  toast,
} from "@fundusstack/ui";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate, useParams } from "@tanstack/react-router";
import { KeyRound, Pause, Play, Trash2, Webhook } from "lucide-react";
import { type ReactNode, type RefObject, useRef, useState } from "react";
import { useHost } from "../../providers/HostProvider.tsx";
import { NotFoundPage } from "../NotFoundPage.tsx";
import { DeliveryLog } from "./DeliveryLog.tsx";
import { formatTime } from "./formatTime.ts";
import { MANAGE_WEBHOOKS } from "./manageWebhooks.ts";
import { WebhookSecretDialog } from "./WebhookSecretDialog.tsx";
import { WebhookStatusBadge } from "./WebhookStatusBadge.tsx";
import { WEBHOOKS_PATH } from "./webhooksPath.ts";

/**
 * One webhook subscription: endpoint, event types and status (also when it
 * disabled itself after failures), enabling and disabling it, rotating its
 * secret (shown once), deleting it, and its delivery log with redelivery.
 * Needs `platform.manage_webhooks`; without it the page is not found.
 */
export function WebhookPage() {
  const { session } = useHost();
  return session.permissions.includes(MANAGE_WEBHOOKS) ? <WebhookDetail /> : <NotFoundPage />;
}

function WebhookDetail() {
  const { i18n } = useHost();
  const { subscriptionId } = useParams({ strict: false }) as { subscriptionId?: string };
  const subscription = useWebhookSubscription(subscriptionId);
  // Held above the page's states: a failing refresh must not take a secret
  // with it that the platform showed only once.
  const [secret, setSecret] = useState<string>();
  const rotateButton = useRef<HTMLButtonElement>(null);
  const back = {
    label: i18n.t("webhooks.detail.back"),
    link: <Link to={WEBHOOKS_PATH} />,
  };
  const breadcrumb = (
    <Breadcrumb aria-label={i18n.t("webhooks.detail.back")}>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink asChild>
            <Link to={WEBHOOKS_PATH}>{i18n.t("webhooks.detail.back")}</Link>
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>{subscription.data?.url ?? subscriptionId}</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
  let content: ReactNode;
  if (subscription.isError) {
    const missing = subscription.error instanceof FundusError && subscription.error.code === "not_found";
    content = (
      <Page>
        <PageHeader breadcrumb={breadcrumb} back={back} title={i18n.t("webhooks.title")} />
        {missing ? (
          <EmptyState icon={<Webhook />} title={i18n.t("webhooks.detail.notFound")} />
        ) : (
          <Alert
            tone="danger"
            title={i18n.t("webhooks.loadFailed")}
            actions={
              <Button size="sm" onClick={() => void subscription.refetch()}>
                {i18n.t("webhooks.retry")}
              </Button>
            }
          >
            {subscription.error.message}
          </Alert>
        )}
      </Page>
    );
  } else if (subscription.data === undefined || subscriptionId === undefined) {
    content = (
      <Page aria-busy>
        <PageHeader breadcrumb={breadcrumb} back={back} title={<Skeleton className="h-7 w-80" />} />
        <Skeleton className="h-40 w-full" />
      </Page>
    );
  } else {
    content = (
      <WebhookOverview
        subscription={subscription.data}
        breadcrumb={breadcrumb}
        back={back}
        rotateButton={rotateButton}
        onSecret={setSecret}
      />
    );
  }
  return (
    <>
      {content}
      <WebhookSecretDialog secret={secret} onDone={() => setSecret(undefined)} returnFocusTo={rotateButton} />
    </>
  );
}

function WebhookOverview({
  subscription,
  breadcrumb,
  back,
  rotateButton,
  onSecret,
}: {
  subscription: VersionedWebhookSubscription;
  breadcrumb: ReactNode;
  back: NonNullable<IPageHeaderProps["back"]>;
  rotateButton: RefObject<HTMLButtonElement | null>;
  /** Shows a new secret; held by the page so it outlives this view. */
  onSecret: (secret: string) => void;
}) {
  const { i18n } = useHost();
  const { client, ...scope } = usePlatformClient();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [confirm, setConfirm] = useState<"rotate" | "delete">();
  const [rotating, setRotating] = useState(false);
  // After a lost race, writes wait until a subscription with another ETag arrived.
  const [rejectedEtag, setRejectedEtag] = useState<string>();
  const refreshing = rejectedEtag === subscription.etag;
  // The button that opened the confirmation, where focus returns when it closes.
  const opener = useRef<HTMLButtonElement | null>(null);
  const active = subscription.status === "active";
  const refresh = () =>
    queryClient.invalidateQueries({ queryKey: platformQueryKey(scope, "webhookSubscriptions") });
  /** Says why a change failed; one that lost a race refreshes the subscription first. */
  const failed = (error: unknown) => {
    if (error instanceof FundusError && error.status === 412) {
      setRejectedEtag(subscription.etag);
      void refresh();
      toast(i18n.t("webhooks.detail.changedMeanwhile"), { variant: "error" });
    } else {
      const description = error instanceof Error ? error.message : String(error);
      toast(i18n.t("webhooks.detail.actionFailed"), { description, variant: "error" });
    }
  };
  const setStatus = useMutation({
    mutationFn: (status: "active" | "disabled") =>
      client.webhookSubscriptions
        .update(subscription.id, { etag: subscription.etag, status })
        .then(valueOrThrow),
    onSuccess: (updated) => {
      // The answer carries the new ETag; the next change needs it at once.
      queryClient.setQueryData(
        platformQueryKey(scope, "webhookSubscriptions", "get", subscription.id),
        updated,
      );
      toast(i18n.t(updated.status === "active" ? "webhooks.detail.enabled" : "webhooks.detail.disabled"), {
        variant: "success",
      });
      void refresh();
    },
    onError: failed,
  });
  /**
   * Rotates the secret. Not a TanStack mutation, so the new secret does not
   * stay in the mutation cache, and without an `Idempotency-Key`, so the
   * platform keeps no copy of the answer for replays.
   */
  const rotate = async () => {
    setRotating(true);
    try {
      const rotated = await client.webhookSubscriptions.rotateSecret(subscription.id).then(valueOrThrow);
      setConfirm(undefined);
      onSecret(rotated.secret);
      void refresh();
    } catch (error) {
      setConfirm(undefined);
      failed(error);
    } finally {
      setRotating(false);
    }
  };
  const remove = useMutation({
    mutationFn: () =>
      client.webhookSubscriptions.delete(subscription.id, { etag: subscription.etag }).then(valueOrThrow),
    onSuccess: () => {
      setConfirm(undefined);
      toast(i18n.t("webhooks.detail.deleted"), { variant: "success" });
      queryClient.removeQueries({ queryKey: platformQueryKey(scope, "webhookSubscriptions", "get") });
      void refresh();
      void navigate({ to: WEBHOOKS_PATH });
    },
    onError: (error) => {
      setConfirm(undefined);
      failed(error);
    },
  });
  const actions = (
    <div className="flex flex-wrap gap-2">
      <Button
        isLoading={setStatus.isPending}
        disabled={refreshing}
        onClick={() => setStatus.mutate(active ? "disabled" : "active")}
      >
        {active ? <Pause aria-hidden /> : <Play aria-hidden />}
        {i18n.t(active ? "webhooks.detail.disable" : "webhooks.detail.enable")}
      </Button>
      <Button
        ref={rotateButton}
        disabled={refreshing}
        onClick={(event) => {
          opener.current = event.currentTarget;
          setConfirm("rotate");
        }}
      >
        <KeyRound aria-hidden />
        {i18n.t("webhooks.detail.rotate")}
      </Button>
      <Button
        variant="danger"
        disabled={refreshing}
        onClick={(event) => {
          opener.current = event.currentTarget;
          setConfirm("delete");
        }}
      >
        <Trash2 aria-hidden />
        {i18n.t("webhooks.detail.delete")}
      </Button>
    </div>
  );
  return (
    <Page>
      <PageHeader
        breadcrumb={breadcrumb}
        back={back}
        title={<span className="break-all">{subscription.url}</span>}
        description={subscription.description}
        actions={actions}
      />
      {!active && (
        <Alert
          tone={subscription.disabledReason === "consecutive_failures" ? "danger" : "neutral"}
          className="mb-6"
        >
          {i18n.t(
            subscription.disabledReason === "consecutive_failures"
              ? "webhooks.detail.disabledAfterFailures"
              : "webhooks.detail.disabledManually",
          )}
        </Alert>
      )}
      <Card className="mb-8">
        <CardHeader titleAs="h2" title={i18n.t("webhooks.detail.overview")} />
        <CardContent>
          <DescriptionList
            items={[
              {
                key: "endpoint",
                term: i18n.t("webhooks.detail.endpoint"),
                details: <span className="break-all">{subscription.url}</span>,
              },
              {
                key: "eventTypes",
                term: i18n.t("webhooks.detail.eventTypes"),
                details: (
                  <span className="flex flex-wrap gap-1">
                    {(subscription.eventTypes ?? []).map((eventType) => (
                      <Code key={eventType}>{eventType}</Code>
                    ))}
                  </span>
                ),
              },
              {
                key: "status",
                term: i18n.t("webhooks.detail.status"),
                details: <WebhookStatusBadge subscription={subscription} />,
              },
              {
                key: "created",
                term: i18n.t("webhooks.detail.created"),
                details: formatTime(i18n, subscription.createdAt),
              },
              {
                key: "updated",
                term: i18n.t("webhooks.detail.updated"),
                details: formatTime(i18n, subscription.updatedAt),
              },
            ]}
          />
        </CardContent>
      </Card>
      <DeliveryLog subscriptionId={subscription.id} active={active} />
      <AlertDialog open={confirm !== undefined} onOpenChange={(open) => !open && setConfirm(undefined)}>
        <AlertDialogContent
          onCloseAutoFocus={(event) => {
            // Back to the button that opened it, as a trigger would.
            const target = opener.current;
            if (target !== null && target.isConnected) {
              event.preventDefault();
              target.focus();
            }
          }}
        >
          <AlertDialogHeader>
            <AlertDialogTitle>
              {i18n.t(confirm === "delete" ? "webhooks.detail.deleteTitle" : "webhooks.detail.rotateTitle")}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {confirm === "delete"
                ? i18n.t("webhooks.detail.deleteDescription", { url: subscription.url })
                : i18n.t("webhooks.detail.rotateDescription")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{i18n.t("webhooks.detail.cancel")}</AlertDialogCancel>
            <AlertDialogAction
              variant={confirm === "delete" ? "danger" : "primary"}
              disabled={rotating || remove.isPending}
              onClick={(event) => {
                // Stays open until the platform answered.
                event.preventDefault();
                if (confirm === "delete") remove.mutate();
                else void rotate();
              }}
            >
              {i18n.t(
                confirm === "delete" ? "webhooks.detail.deleteConfirm" : "webhooks.detail.rotateConfirm",
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Page>
  );
}
