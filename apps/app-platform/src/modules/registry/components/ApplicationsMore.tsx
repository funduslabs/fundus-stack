import { Alert, Button } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import type { IApplicationsMoreProps } from "../interfaces/IApplicationsMoreProps.ts";
import { useRegistryText } from "../hooks/useRegistryText.ts";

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
  const t = useRegistryText();
  if (isFetchNextPageError) {
    const retry = (
      <Button size="sm" onClick={onFetchNextPage}>
        {t.fixed("retry")}
      </Button>
    );
    return (
      <Alert tone="danger" className="mt-4" title={t.fixed("applicationsLoadMoreFailed")} actions={retry} />
    );
  }
  if (!hasNextPage) return null;
  return (
    <div className="mt-4 flex justify-center">
      <Button isLoading={isFetchingNextPage} onClick={onFetchNextPage}>
        {t.fixed("applicationsLoadMore")}
      </Button>
    </div>
  );
}
