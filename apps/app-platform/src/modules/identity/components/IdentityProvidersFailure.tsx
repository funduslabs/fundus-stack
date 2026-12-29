import { Alert, Button } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import { errorText } from "../../../services/errorText.ts";
import { useIdentityProvidersText } from "../hooks/useIdentityProvidersText.ts";
import type { IIdentityProvidersFailureProps } from "../interfaces/IIdentityProvidersFailureProps.ts";

/**
 * Says that the identity providers could not be read, why, and offers to try again.
 *
 * @param props The error and what tries again.
 * @returns The alert.
 */
export function IdentityProvidersFailure({ error, onRetry }: IIdentityProvidersFailureProps): JSX.Element {
  const t = useIdentityProvidersText();
  const { i18n } = useHost();
  return (
    <Alert
      tone="danger"
      title={t.fixed("loadFailed")}
      actions={<Button onClick={onRetry}>{i18n.fixed("common.retry")}</Button>}
    >
      {errorText(i18n, error)}
    </Alert>
  );
}
