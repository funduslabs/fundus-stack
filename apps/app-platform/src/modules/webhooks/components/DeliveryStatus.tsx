import { Badge } from "@fundusstack/ui";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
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
  const { i18n } = useHost();
  const formatTime = useFormatTime();
  const { status, nextAttemptAt } = delivery;
  return (
    <span className="flex flex-col items-start gap-1">
      {status !== undefined && (
        // Only deliveries still on their way move: pending pings, failed ticks until the next attempt.
        <Badge tone={DELIVERY_TONES[status]} hasDot isAnimated={isInFlight(status)}>
          {i18n.t(`webhooks.deliveries.status.${status}`)}
        </Badge>
      )}
      {status === "failed" && nextAttemptAt !== undefined && nextAttemptAt !== null && (
        <span className="text-sm text-fg-muted">
          {i18n.t("webhooks.deliveries.nextAttempt", { time: formatTime(nextAttemptAt) })}
        </span>
      )}
    </span>
  );
}
