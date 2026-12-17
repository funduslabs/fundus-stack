import { useParams } from "@tanstack/react-router";
import type { JSX } from "react";
import { PLATFORM_PERMISSIONS } from "../../../constants/PLATFORM_PERMISSIONS.ts";
import { useHost } from "../../../hooks/useHost.ts";
import { NotFoundPage } from "../../../components/NotFoundPage.tsx";
import { WebhookDetail } from "./WebhookDetail.tsx";

/**
 * One webhook subscription: endpoint, event types and status (also when it
 * disabled itself after failures), enabling and disabling it, rotating its
 * secret (shown once), deleting it, and its delivery log with redelivery.
 * Needs `platform.manage_webhooks`; without it the page is not found.
 *
 * @returns The page.
 */
export function WebhookPage(): JSX.Element {
  const { session } = useHost();
  const { subscriptionId } = useParams({ strict: false });
  if (!session.permissions.includes(PLATFORM_PERMISSIONS.manageWebhooks) || subscriptionId === undefined)
    return <NotFoundPage />;
  return <WebhookDetail subscriptionId={subscriptionId} />;
}
