import { Alert, Button } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import type { IApplicationsLoadFailedProps } from "../interfaces/IApplicationsLoadFailedProps.ts";
import { useRegistryText } from "../hooks/useRegistryText.ts";

/**
 * That the applications could not be read, with a button that reads them again.
 *
 * @param props What reads them again.
 * @returns The alert.
 */
export function ApplicationsLoadFailed({ onRetry }: IApplicationsLoadFailedProps): JSX.Element {
  const t = useRegistryText();
  const retry = (
    <Button size="sm" onClick={onRetry}>
      {t.fixed("retry")}
    </Button>
  );
  return <Alert tone="danger" title={t.fixed("applicationsLoadFailed")} actions={retry} />;
}
