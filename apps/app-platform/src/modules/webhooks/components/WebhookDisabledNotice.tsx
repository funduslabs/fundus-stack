import { Alert } from "@fundusstack/ui";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import type { IWebhookSubscriptionProps } from "../interfaces/IWebhookSubscriptionProps.ts";

/**
 * Says why a subscription delivers nothing: disabled by an administrator,
 * or after repeated failures; nothing while it is active.
 *
 * @param props The subscription.
 * @returns The notice, or nothing.
 */
export function WebhookDisabledNotice({ subscription }: IWebhookSubscriptionProps): JSX.Element | null {
  const { i18n } = useHost();
  if (subscription.status === "active") return null;
  const isAfterFailures = subscription.disabledReason === "consecutive_failures";
  return (
    <Alert tone={isAfterFailures ? "danger" : "neutral"} className="mb-6">
      {i18n.t(isAfterFailures ? "webhooks.detail.disabledAfterFailures" : "webhooks.detail.disabledManually")}
    </Alert>
  );
}
