import { StatusIndicator } from "@fundusstack/ui";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import type { IMfaStatusProps } from "../interfaces/IMfaStatusProps.ts";

/**
 * Whether a user signs in with an authenticator app as well as the email code.
 *
 * @param props Whether they do.
 * @returns The indicator.
 */
export function MfaStatus({ isEnabled }: IMfaStatusProps): JSX.Element {
  const { i18n } = useHost();
  return (
    <StatusIndicator
      tone={isEnabled ? "success" : "neutral"}
      size="sm"
      className={isEnabled ? undefined : "text-fg-muted"}
    >
      {i18n.t(isEnabled ? "users.mfaOn" : "users.mfaOff")}
    </StatusIndicator>
  );
}
