import { Badge } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useWebhooksText } from "../hooks/useWebhooksText.ts";
import { DELIVERY_STATUS_TEXTS } from "../constants/DELIVERY_STATUS_TEXTS.ts";
import { DELIVERY_TONES } from "../constants/DELIVERY_TONES.ts";
import type { IDeliveryProps } from "../interfaces/IDeliveryProps.ts";
import { isInFlight } from "../services/isInFlight.ts";
import { useFormatTime } from "../hooks/useFormatTime.ts";

/**
 * The state of a delivery, and when a failed one is tried next.
 *
 * @param props The delivery.
 * @returns The cell.
 */
export function DeliveryStatus({ delivery }: IDeliveryProps): JSX.Element {
  const t = useWebhooksText();
  const formatTime = useFormatTime();
  const { status, nextAttemptAt } = delivery;
  return (
    <span className="flex flex-col items-start gap-1">
      {status !== undefined && (
        // Only deliveries still on their way move: pending pings, failed ticks until the next attempt.
        <Badge tone={DELIVERY_TONES[status]} hasDot isAnimated={isInFlight(status)}>
          {t.fixed(DELIVERY_STATUS_TEXTS[status])}
        </Badge>
      )}
      {status === "failed" && nextAttemptAt !== undefined && nextAttemptAt !== null && (
        <span className="text-sm text-fg-muted">
          {t("deliveriesNextAttempt", { time: formatTime(nextAttemptAt) })}
        </span>
      )}
    </span>
  );
}
