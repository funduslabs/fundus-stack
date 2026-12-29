import { FundusError } from "@fundusstack/platform-sdk/core";
import { Alert, Button, Page } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import { errorText } from "../../../services/errorText.ts";
import { NotFoundPage } from "../../../components/NotFoundPage.tsx";
import type { IServiceAccountReadErrorProps } from "../interfaces/IServiceAccountReadErrorProps.ts";

/**
 * A service account's page when the account could not be read: not found
 * for an unknown account, else why, with a retry.
 *
 * @param props Why, and how to read the account again.
 * @returns The page.
 */
export function ServiceAccountReadError({ error, onRetry }: IServiceAccountReadErrorProps): JSX.Element {
  const { i18n } = useHost();
  if (error instanceof FundusError && error.code === "not_found") return <NotFoundPage />;
  return (
    <Page>
      <Alert tone="danger" actions={<Button onClick={onRetry}>{i18n.fixed("common.retry")}</Button>}>
        {errorText(i18n, error)}
      </Alert>
    </Page>
  );
}
