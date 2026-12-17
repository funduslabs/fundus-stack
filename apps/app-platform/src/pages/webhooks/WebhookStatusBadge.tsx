import type { WebhookSubscription } from "@fundusstack/platform-sdk";
import { Badge } from "@fundusstack/ui";
import { useHost } from "../../providers/HostProvider.tsx";

/** Whether a subscription delivers, is disabled, or disabled itself after failures. */
export function WebhookStatusBadge({ subscription }: { subscription: WebhookSubscription }) {
  const { i18n } = useHost();
  if (subscription.status === "active") {
    return (
      <Badge tone="success" hasDot>
        {i18n.t("webhooks.status.active")}
      </Badge>
    );
  }
  return subscription.disabledReason === "consecutive_failures" ? (
    // Shakes: the platform switched it off, and only an admin can switch it on again.
    <Badge tone="danger" hasDot isAnimated>
      {i18n.t("webhooks.status.disabledAfterFailures")}
    </Badge>
  ) : (
    <Badge tone="neutral" hasDot>
      {i18n.t("webhooks.status.disabled")}
    </Badge>
  );
}
