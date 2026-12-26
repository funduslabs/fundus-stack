import { Button } from "@fundusstack/module-sdk/components";
import { Send } from "lucide-react";
import type { JSX } from "react";
import { useWebhooksText } from "../hooks/useWebhooksText.ts";
import type { IRedeliverButtonProps } from "../interfaces/IRedeliverButtonProps.ts";
import { useFormatTime } from "../hooks/useFormatTime.ts";

/**
 * Delivers a delivery again, while the subscription is active.
 *
 * @param props The delivery, whether the subscription is active and the redelivery.
 * @returns The button.
 */
export function RedeliverButton({ delivery, isActive, redelivery }: IRedeliverButtonProps): JSX.Element {
  const t = useWebhooksText();
  const formatTime = useFormatTime();
  const isRedelivering = redelivery.redelivering.has(delivery.id);
  return (
    <Button
      size="sm"
      // The visible label first, then which delivery (WCAG 2.5.3).
      aria-label={t("deliveriesRedeliverLabel", {
        event: delivery.eventType ?? "",
        time: formatTime(delivery.createdAt),
      })}
      disabled={!isActive || isRedelivering}
      isLoading={isRedelivering}
      title={isActive ? undefined : t("deliveriesRedeliverDisabled")}
      onClick={() => redelivery.redeliver(delivery.id)}
    >
      <Send aria-hidden />
      {t("deliveriesRedeliver")}
    </Button>
  );
}
