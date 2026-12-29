import { Badge } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useRegistryText } from "../hooks/useRegistryText.ts";
import type { ICustomerServiceStatusBadgeProps } from "../interfaces/ICustomerServiceStatusBadgeProps.ts";

/**
 * Whether the proxy forwards calls to a customer service.
 *
 * @param props The status.
 * @returns The badge.
 */
export function CustomerServiceStatusBadge({ status }: ICustomerServiceStatusBadgeProps): JSX.Element {
  const t = useRegistryText();
  return status === "disabled" ? (
    <Badge tone="neutral" hasDot>
      {t.fixed("statusDisabled")}
    </Badge>
  ) : (
    <Badge tone="success" hasDot>
      {t.fixed("statusActive")}
    </Badge>
  );
}
