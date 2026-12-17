import { Button } from "@fundusstack/ui";
import { Send } from "lucide-react";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import type { IRedeliverButtonProps } from "../interfaces/IRedeliverButtonProps.ts";
import { useFormatTime } from "../hooks/useFormatTime.ts";

/**
 * Delivers a delivery again, while the subscription is active.
 *
 * @param props The delivery, whether the subscription is active and the redelivery.
 * @returns The button.
 */
export function RedeliverButton({ delivery, isActive, redelivery }: IRedeliverButtonProps): JSX.Element {
  const { i18n } = useHost();
  const formatTime = useFormatTime();
  const isRedelivering = redelivery.redelivering.has(delivery.id);
  return (
    <Button
      size="sm"
      // The visible label first, then which delivery (WCAG 2.5.3).
      aria-label={i18n.t("webhooks.deliveries.redeliverLabel", {
        event: delivery.eventType,
        time: formatTime(delivery.createdAt),
      })}
      disabled={!isActive || isRedelivering}
      isLoading={isRedelivering}
      title={isActive ? undefined : i18n.t("webhooks.deliveries.redeliverDisabled")}
      onClick={() => void redelivery.redeliver(delivery.id)}
    >
      <Send aria-hidden />
      {i18n.t("webhooks.deliveries.redeliver")}
    </Button>
  );
}
