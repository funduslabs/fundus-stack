import { Alert, Button } from "@fundusstack/ui";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import type { ILoadFailedAlertProps } from "../interfaces/ILoadFailedAlertProps.ts";

/**
 * Says that a read failed, with the platform's message and a way to try again.
 *
 * @param props What failed, the error and what tries again.
 * @returns The alert.
 */
export function LoadFailedAlert({ title, error, onRetry }: ILoadFailedAlertProps): JSX.Element {
  const { i18n } = useHost();
  const retry = (
    <Button size="sm" onClick={onRetry}>
      {i18n.t("webhooks.retry")}
    </Button>
  );
  return (
    <Alert tone="danger" title={title} actions={retry}>
      {error.message}
    </Alert>
  );
}
