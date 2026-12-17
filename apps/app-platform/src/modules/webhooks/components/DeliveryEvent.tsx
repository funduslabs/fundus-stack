import { Badge, Code } from "@fundusstack/ui";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import type { IDeliveryProps } from "../interfaces/IDeliveryProps.ts";

/**
 * The event type of a delivery, marked when it delivers another one again.
 *
 * @param props The delivery.
 * @returns The cell.
 */
export function DeliveryEvent({ delivery }: IDeliveryProps): JSX.Element {
  const { i18n } = useHost();
  return (
    <span className="flex flex-col items-start gap-1">
      <Code>{delivery.eventType}</Code>
      {delivery.redeliveryOf !== null && <Badge>{i18n.t("webhooks.deliveries.redelivery")}</Badge>}
    </span>
  );
}
