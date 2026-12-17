import { Badge } from "@fundusstack/ui";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import type { IProductEnabledBadgeProps } from "../interfaces/IProductEnabledBadgeProps.ts";

/**
 * Whether a product is enabled for the organization.
 *
 * @param props Whether it is enabled.
 * @returns The badge.
 */
export function ProductEnabledBadge({ isEnabled }: IProductEnabledBadgeProps): JSX.Element {
  const { i18n } = useHost();
  return (
    <Badge tone={isEnabled ? "success" : "neutral"} hasDot>
      {i18n.t(isEnabled ? "productOverview.enabled" : "productOverview.notEnabled")}
    </Badge>
  );
}
