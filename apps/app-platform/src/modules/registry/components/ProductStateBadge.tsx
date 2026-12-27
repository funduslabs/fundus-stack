import { Badge } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useRegistryText } from "../hooks/useRegistryText.ts";
import type { IProductStateBadgeProps } from "../interfaces/IProductStateBadgeProps.ts";

/**
 * Whether a product is enabled for the organization, or needs attention.
 *
 * @param props The state.
 * @returns The badge.
 */
export function ProductStateBadge({ state }: IProductStateBadgeProps): JSX.Element {
  const t = useRegistryText();
  return (
    <Badge tone={state.tone} hasDot>
      {t(state.label)}
    </Badge>
  );
}
