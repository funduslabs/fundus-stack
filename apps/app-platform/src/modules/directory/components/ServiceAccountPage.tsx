import { useServiceAccount } from "@fundusstack/platform-sdk/react";
import { Page, Skeleton } from "@fundusstack/ui";
import { useParams } from "@tanstack/react-router";
import type { JSX } from "react";
import { ServiceAccountDetails } from "./ServiceAccountDetails.tsx";
import { ServiceAccountReadError } from "./ServiceAccountReadError.tsx";

/**
 * `/organization/service-accounts/$serviceAccountId`: one service account,
 * its owner and expiry, suspending, reactivating and deleting it, its
 * client credentials, and the roles and permissions given to it.
 *
 * @returns The page.
 */
export function ServiceAccountPage(): JSX.Element {
  const { serviceAccountId } = useParams({ strict: false });
  const account = useServiceAccount(serviceAccountId);
  function handleRetry(): void {
    void account.refetch();
  }
  if (account.isPending) {
    return (
      <Page>
        <Skeleton className="h-10 w-64" />
      </Page>
    );
  }
  if (account.isError) return <ServiceAccountReadError error={account.error} onRetry={handleRetry} />;
  return <ServiceAccountDetails serviceAccount={account.data} />;
}
