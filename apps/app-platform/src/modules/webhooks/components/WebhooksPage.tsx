import type { JSX } from "react";
import { PLATFORM_PERMISSIONS } from "../../../constants/PLATFORM_PERMISSIONS.ts";
import { useHost } from "../../../hooks/useHost.ts";
import { NotFoundPage } from "../../../components/NotFoundPage.tsx";
import { WebhookList } from "./WebhookList.tsx";

/**
 * The organisation's webhook subscriptions (ADR G-0011 §8.6): endpoint,
 * event types and status, and adding one, whose signing secret is shown
 * once, also with the command menu (`?action=create`). Needs
 * `platform.manage_webhooks`; without it the page is not found.
 *
 * @returns The page.
 */
export function WebhooksPage(): JSX.Element {
  const { session } = useHost();
  return session.permissions.includes(PLATFORM_PERMISSIONS.manageWebhooks) ? (
    <WebhookList />
  ) : (
    <NotFoundPage />
  );
}
