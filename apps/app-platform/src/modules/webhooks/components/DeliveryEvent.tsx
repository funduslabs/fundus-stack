import { Badge, Code } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useWebhooksText } from "../hooks/useWebhooksText.ts";
import type { IDeliveryProps } from "../interfaces/IDeliveryProps.ts";

/**
 * The event type of a delivery, marked when it delivers another one again.
 *
 * @param props The delivery.
 * @returns The cell.
 */
export function DeliveryEvent({ delivery }: IDeliveryProps): JSX.Element {
  const t = useWebhooksText();
  return (
    <span className="flex flex-col items-start gap-1">
      <Code>{delivery.eventType}</Code>
      {delivery.redeliveryOf !== null && <Badge>{t.fixed("deliveriesRedelivery")}</Badge>}
    </span>
  );
}
