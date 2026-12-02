import type { WebhookSubscription } from "@funduslabs/platform-sdk";
import { Badge } from "@funduslabs/ui";
import { useHost } from "../../host/HostContext.tsx";

/** Whether a subscription delivers, is disabled, or disabled itself after failures. */
export function WebhookStatusBadge({ subscription }: { subscription: WebhookSubscription }) {
  const { i18n } = useHost();
  if (subscription.status === "active") {
    return (
      <Badge tone="success" dot>
        {i18n.t("webhooks.status.active")}
      </Badge>
    );
  }
  return subscription.disabledReason === "consecutive_failures" ? (
    <Badge tone="danger" dot>
      {i18n.t("webhooks.status.disabledAfterFailures")}
    </Badge>
  ) : (
    <Badge tone="neutral" dot>
      {i18n.t("webhooks.status.disabled")}
    </Badge>
  );
}
