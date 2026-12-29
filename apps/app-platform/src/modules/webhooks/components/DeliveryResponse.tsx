import { Code } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useWebhooksText } from "../hooks/useWebhooksText.ts";
import type { IDeliveryProps } from "../interfaces/IDeliveryProps.ts";

/**
 * The HTTP status the endpoint last answered a delivery with; whether it
 * answered at all otherwise.
 *
 * @param props The delivery.
 * @returns The cell.
 */
export function DeliveryResponse({ delivery }: IDeliveryProps): JSX.Element {
  const t = useWebhooksText();
  if (delivery.responseStatus !== null && delivery.responseStatus !== undefined)
    return <Code>{delivery.responseStatus}</Code>;
  return (
    <span className="text-fg-muted">
      {(delivery.attempts ?? 0) > 0 ? t.fixed("deliveriesNoResponse") : t.fixed("never")}
    </span>
  );
}
