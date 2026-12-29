import type { JSX } from "react";
import { Alert } from "../../components/components/Alert.tsx";
import { Button } from "../../components/components/Button.tsx";
import { useUiTranslation } from "../../components/hooks/useUiTranslation.ts";
import type { IPrincipalPickerErrorProps } from "../interfaces/IPrincipalPickerErrorProps.ts";

/**
 * Says why the candidates of a `PrincipalPicker` could not be read.
 *
 * @param props See {@link IPrincipalPickerErrorProps}.
 * @returns The alert.
 */
export function PrincipalPickerError({ error, onRetry }: IPrincipalPickerErrorProps): JSX.Element {
  const t = useUiTranslation();
  function handleRetry(): void {
    onRetry?.();
  }
  const retry = onRetry && (
    <Button type="button" size="sm" onClick={handleRetry}>
      {t.fixed("principalPicker.retry")}
    </Button>
  );
  return (
    <Alert tone="danger" title={t.fixed("principalPicker.failed")} actions={retry}>
      {error}
    </Alert>
  );
}
