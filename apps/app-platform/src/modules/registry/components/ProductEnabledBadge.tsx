import { Badge } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import type { IProductEnabledBadgeProps } from "../interfaces/IProductEnabledBadgeProps.ts";
import { useRegistryText } from "../hooks/useRegistryText.ts";

/**
 * Whether a product is enabled for the organization.
 *
 * @param props Whether it is enabled.
 * @returns The badge.
 */
export function ProductEnabledBadge({ isEnabled }: IProductEnabledBadgeProps): JSX.Element {
  const t = useRegistryText();
  return (
    <Badge tone={isEnabled ? "success" : "neutral"} hasDot>
      {t(isEnabled ? "productsEnabled" : "productsNotEnabled")}
    </Badge>
  );
}
