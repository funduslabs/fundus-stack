import { Alert, Button } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import { errorText } from "../../../services/errorText.ts";
import { useRegistryText } from "../hooks/useRegistryText.ts";
import type { IRegistryLoadFailedProps } from "../interfaces/IRegistryLoadFailedProps.ts";

/**
 * Says why the customer services or the modules could not be read.
 *
 * @param props What failed, why and the retry.
 * @returns The alert.
 */
export function RegistryLoadFailed({ title, error, onRetry }: IRegistryLoadFailedProps): JSX.Element {
  const t = useRegistryText();
  const { i18n } = useHost();
  const retry = (
    <Button size="sm" onClick={onRetry}>
      {t.fixed("retry")}
    </Button>
  );
  return (
    <Alert tone="danger" title={title} actions={retry}>
      {errorText(i18n, error)}
    </Alert>
  );
}
