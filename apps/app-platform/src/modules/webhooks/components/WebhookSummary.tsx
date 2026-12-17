import { Card, CardContent, CardHeader, DescriptionList } from "@fundusstack/ui";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import { EventTypeList } from "./EventTypeList.tsx";
import type { IWebhookSubscriptionProps } from "../interfaces/IWebhookSubscriptionProps.ts";
import { WebhookStatusBadge } from "./WebhookStatusBadge.tsx";
import { useFormatTime } from "../hooks/useFormatTime.ts";

/**
 * A subscription's endpoint, event types, status, and when it was created and changed.
 *
 * @param props The subscription.
 * @returns The card.
 */
export function WebhookSummary({ subscription }: IWebhookSubscriptionProps): JSX.Element {
  const { i18n } = useHost();
  const formatTime = useFormatTime();
  const items = [
    {
      key: "endpoint",
      term: i18n.t("webhooks.detail.endpoint"),
      details: <span className="break-all">{subscription.url}</span>,
    },
    {
      key: "eventTypes",
      term: i18n.t("webhooks.detail.eventTypes"),
      details: <EventTypeList eventTypes={subscription.eventTypes} />,
    },
    {
      key: "status",
      term: i18n.t("webhooks.detail.status"),
      details: <WebhookStatusBadge subscription={subscription} />,
    },
    { key: "created", term: i18n.t("webhooks.detail.created"), details: formatTime(subscription.createdAt) },
    { key: "updated", term: i18n.t("webhooks.detail.updated"), details: formatTime(subscription.updatedAt) },
  ];
  return (
    <Card className="mb-8">
      <CardHeader titleAs="h2" title={i18n.t("webhooks.detail.overview")} />
      <CardContent>
        <DescriptionList items={items} />
      </CardContent>
    </Card>
  );
}
