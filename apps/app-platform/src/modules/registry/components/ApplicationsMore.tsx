import { Alert, Button } from "@fundusstack/ui";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import type { IApplicationsMoreProps } from "../interfaces/IApplicationsMoreProps.ts";

/**
 * Below the table: the button that reads the next page, or that it could
 * not be read, with a button that reads it again.
 *
 * @param props Whether there is a further page and how its read went.
 * @returns The button or the alert, or nothing on the last page.
 */
export function ApplicationsMore({
  hasNextPage,
  isFetchingNextPage,
  isFetchNextPageError,
  onFetchNextPage,
}: IApplicationsMoreProps): JSX.Element | null {
  const { i18n } = useHost();
  if (isFetchNextPageError) {
    const retry = (
      <Button size="sm" onClick={onFetchNextPage}>
        {i18n.t("admin.retry")}
      </Button>
    );
    return (
      <Alert tone="danger" className="mt-4" title={i18n.t("applications.loadMoreFailed")} actions={retry} />
    );
  }
  if (!hasNextPage) return null;
  return (
    <div className="mt-4 flex justify-center">
      <Button isLoading={isFetchingNextPage} onClick={onFetchNextPage}>
        {i18n.t("applications.loadMore")}
      </Button>
    </div>
  );
}
