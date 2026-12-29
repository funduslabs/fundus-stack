import { Alert, Button } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useHost } from "../hooks/useHost.ts";
import type { IInlineReadErrorProps } from "../interfaces/IInlineReadErrorProps.ts";

/**
 * A part of a page that could not be read, with the reason and a retry,
 * instead of a spinner that never ends or a list that looks empty.
 *
 * @param props See {@link IInlineReadErrorProps}.
 * @returns The alert.
 */
export function InlineReadError({ error, onRetry }: IInlineReadErrorProps): JSX.Element {
  const { i18n } = useHost();
  return (
    <Alert
      tone="danger"
      title={i18n.fixed("orgAccess.readFailed")}
      actions={
        <Button size="sm" onClick={onRetry}>
          {i18n.fixed("orgAccess.retry")}
        </Button>
      }
    >
      {error.message}
    </Alert>
  );
}
