import { StatusIndicator } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import type { IMfaStatusProps } from "../interfaces/IMfaStatusProps.ts";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";

/**
 * Whether a user signs in with an authenticator app as well as the email code.
 *
 * @param props Whether they do.
 * @returns The indicator.
 */
export function MfaStatus({ isEnabled }: IMfaStatusProps): JSX.Element {
  const t = useDirectoryText();
  return (
    <StatusIndicator
      tone={isEnabled ? "success" : "neutral"}
      size="sm"
      className={isEnabled ? undefined : "text-fg-muted"}
    >
      {t.fixed(isEnabled ? "usersMfaOn" : "usersMfaOff")}
    </StatusIndicator>
  );
}
