import { FundusError } from "@fundusstack/platform-sdk/core";
import { Alert, Page } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useHost } from "../hooks/useHost.ts";
import type { IReadFailureProps } from "../interfaces/IReadFailureProps.ts";
import { NotFoundPage } from "./NotFoundPage.tsx";

/**
 * The page of a resource that could not be read: not found (the API says
 * the same for one the user may not see), or the reason in an alert.
 *
 * @param props See {@link IReadFailureProps}.
 * @returns The page.
 */
export function ReadFailure({ error }: IReadFailureProps): JSX.Element {
  const { i18n } = useHost();
  if (error instanceof FundusError && error.code === "not_found") return <NotFoundPage />;
  return (
    <Page>
      <Alert tone="danger" role="alert" title={i18n.fixed("orgAccess.readFailed")}>
        {error?.message}
      </Alert>
    </Page>
  );
}
