import { FundusError } from "@fundusstack/core";
import { Alert, Page } from "@fundusstack/ui";
import { useHost } from "../providers/HostProvider.tsx";
import { NotFoundPage } from "../pages/NotFoundPage.tsx";

/**
 * The page of a resource that could not be read: not found (the API says
 * the same for one the user may not see), or the reason in an alert.
 */
export function ReadFailure({ error }: { readonly error: Error | null }) {
  const { i18n } = useHost();
  if (error instanceof FundusError && error.code === "not_found") return <NotFoundPage />;
  return (
    <Page>
      <Alert tone="danger" role="alert" title={i18n.t("orgAccess.readFailed")}>
        {error?.message}
      </Alert>
    </Page>
  );
}
