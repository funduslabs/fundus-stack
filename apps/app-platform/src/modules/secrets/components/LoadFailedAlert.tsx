import { Alert, Button } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useSecretsErrorText } from "../hooks/useSecretsErrorText.ts";
import { useSecretsText } from "../hooks/useSecretsText.ts";
import type { ILoadFailedAlertProps } from "../interfaces/ILoadFailedAlertProps.ts";
import { isSourceError } from "../services/isSourceError.ts";

/**
 * Says that a read failed, whether because of the secret source or the
 * platform, with a way to try again.
 *
 * @param props The error and what tries again.
 * @returns The alert.
 */
export function LoadFailedAlert({ error, onRetry }: ILoadFailedAlertProps): JSX.Element {
  const t = useSecretsText();
  const describe = useSecretsErrorText();
  const isOfSource = isSourceError(error);
  return (
    <Alert
      tone={isOfSource ? "warning" : "danger"}
      title={t.fixed(isOfSource ? "sourceFailed" : "loadFailed")}
      actions={
        <Button size="sm" onClick={onRetry}>
          {t.fixed("retry")}
        </Button>
      }
    >
      {isOfSource ? describe(error) : error.message}
    </Alert>
  );
}
