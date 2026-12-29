import { Badge } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useWebhooksText } from "../hooks/useWebhooksText.ts";
import type { IWebhookStatusBadgeProps } from "../interfaces/IWebhookStatusBadgeProps.ts";

/**
 * Whether a subscription delivers, is disabled, or disabled itself after failures.
 *
 * @param props The subscription.
 * @returns The badge.
 */
export function WebhookStatusBadge({ subscription }: IWebhookStatusBadgeProps): JSX.Element {
  const t = useWebhooksText();
  if (subscription.status === "active") {
    return (
      <Badge tone="success" hasDot>
        {t.fixed("statusActive")}
      </Badge>
    );
  }
  return subscription.disabledReason === "consecutive_failures" ? (
    // Shakes: the platform switched it off, and only an admin can switch it on again.
    <Badge tone="danger" hasDot isAnimated>
      {t.fixed("statusDisabledAfterFailures")}
    </Badge>
  ) : (
    <Badge tone="neutral" hasDot>
      {t.fixed("statusDisabled")}
    </Badge>
  );
}
