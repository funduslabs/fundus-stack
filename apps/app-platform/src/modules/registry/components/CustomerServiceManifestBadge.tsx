import { Badge } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useRegistryText } from "../hooks/useRegistryText.ts";
import type { ICustomerServiceManifestBadgeProps } from "../interfaces/ICustomerServiceManifestBadgeProps.ts";

/**
 * The state of the manifest the platform last read from a customer
 * service: not read yet, valid, invalid, or no longer reachable.
 *
 * @param props The state.
 * @returns The badge.
 */
export function CustomerServiceManifestBadge({ state }: ICustomerServiceManifestBadgeProps): JSX.Element {
  const t = useRegistryText();
  switch (state) {
    case "valid":
      return (
        <Badge tone="success" hasDot>
          {t.fixed("manifestValid")}
        </Badge>
      );
    case "invalid":
      return (
        <Badge tone="danger" hasDot>
          {t.fixed("manifestInvalid")}
        </Badge>
      );
    case "unreachable":
      return (
        <Badge tone="warning" hasDot>
          {t.fixed("manifestUnreachable")}
        </Badge>
      );
    default:
      return (
        <Badge tone="neutral" hasDot>
          {t.fixed("manifestPending")}
        </Badge>
      );
  }
}
