import { Code } from "@fundusstack/ui";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import type { IDeliveryProps } from "../interfaces/IDeliveryProps.ts";

/**
 * The HTTP status the endpoint last answered a delivery with; whether it
 * answered at all otherwise.
 *
 * @param props The delivery.
 * @returns The cell.
 */
export function DeliveryResponse({ delivery }: IDeliveryProps): JSX.Element {
  const { i18n } = useHost();
  if (delivery.responseStatus !== null && delivery.responseStatus !== undefined)
    return <Code>{delivery.responseStatus}</Code>;
  return (
    <span className="text-fg-muted">
      {(delivery.attempts ?? 0) > 0 ? i18n.t("webhooks.deliveries.noResponse") : i18n.t("webhooks.never")}
    </span>
  );
}
