import { Card, CardContent, CardHeader, DescriptionList } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useWebhooksText } from "../hooks/useWebhooksText.ts";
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
  const t = useWebhooksText();
  const formatTime = useFormatTime();
  const items = [
    {
      key: "endpoint",
      term: t.fixed("detailEndpoint"),
      details: <span className="break-all">{subscription.url}</span>,
    },
    {
      key: "eventTypes",
      term: t.fixed("detailEventTypes"),
      details: <EventTypeList eventTypes={subscription.eventTypes} />,
    },
    {
      key: "status",
      term: t.fixed("detailStatus"),
      details: <WebhookStatusBadge subscription={subscription} />,
    },
    { key: "created", term: t.fixed("detailCreated"), details: formatTime(subscription.createdAt) },
    { key: "updated", term: t.fixed("detailUpdated"), details: formatTime(subscription.updatedAt) },
  ];
  return (
    <Card className="mb-8">
      <CardHeader titleAs="h2" title={t.fixed("detailOverview")} />
      <CardContent>
        <DescriptionList items={items} />
      </CardContent>
    </Card>
  );
}
