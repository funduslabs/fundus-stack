import { Badge } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useIdentityProvidersText } from "../hooks/useIdentityProvidersText.ts";
import type { IIdentityProviderProps } from "../interfaces/IIdentityProviderProps.ts";

/**
 * Whether a provider is offered at sign-in or switched off.
 *
 * @param props The provider.
 * @returns The badge.
 */
export function IdentityProviderStatusBadge({ provider }: IIdentityProviderProps): JSX.Element {
  const t = useIdentityProvidersText();
  return provider.status === "active" ? (
    <Badge tone="success" hasDot>
      {t.fixed("statusActive")}
    </Badge>
  ) : (
    <Badge tone="neutral" hasDot>
      {t.fixed("statusDisabled")}
    </Badge>
  );
}
