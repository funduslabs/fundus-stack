import { Alert, Button } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { errorText } from "../../../services/errorText.ts";
import { useHost } from "../../../hooks/useHost.ts";
import { useNotificationsText } from "../hooks/useNotificationsText.ts";
import type { INotificationsFailedProps } from "../interfaces/INotificationsFailedProps.ts";

/**
 * That the notifications could not be read, with a button that tries again.
 *
 * @param props See {@link INotificationsFailedProps}.
 * @returns The alert.
 */
export function NotificationsFailed({ error, onRetry }: INotificationsFailedProps): JSX.Element {
  const t = useNotificationsText();
  const { i18n } = useHost();
  const retry = (
    <Button variant="secondary" size="sm" onClick={onRetry}>
      {t.fixed("retry")}
    </Button>
  );
  return (
    <Alert role="alert" tone="danger" className="m-4" actions={retry}>
      {errorText(i18n, error)}
    </Alert>
  );
}
