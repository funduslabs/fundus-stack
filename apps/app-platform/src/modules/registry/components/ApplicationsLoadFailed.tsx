import { Alert, Button } from "@fundusstack/ui";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import type { IApplicationsLoadFailedProps } from "../interfaces/IApplicationsLoadFailedProps.ts";

/**
 * That the applications could not be read, with a button that reads them again.
 *
 * @param props What reads them again.
 * @returns The alert.
 */
export function ApplicationsLoadFailed({ onRetry }: IApplicationsLoadFailedProps): JSX.Element {
  const { i18n } = useHost();
  const retry = (
    <Button size="sm" onClick={onRetry}>
      {i18n.t("admin.retry")}
    </Button>
  );
  return <Alert tone="danger" title={i18n.t("applications.loadFailed")} actions={retry} />;
}
