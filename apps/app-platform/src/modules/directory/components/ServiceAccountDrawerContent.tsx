import { useServiceAccount } from "@fundusstack/platform-sdk/react";
import type { JSX } from "react";
import { ServiceAccountSectionsSkeleton } from "./ServiceAccountSectionsSkeleton.tsx";
import { InlineReadError } from "../../../components/InlineReadError.tsx";
import { useHolds } from "../../../hooks/useHolds.ts";
import { MANAGE_SERVICE_ACCOUNTS } from "../constants/MANAGE_SERVICE_ACCOUNTS.ts";
import type { IPrincipalDrawerContentProps } from "../interfaces/IPrincipalDrawerContentProps.ts";
import { ServiceAccountCredentials } from "./ServiceAccountCredentials.tsx";
import { ServiceAccountOverview } from "./ServiceAccountOverview.tsx";

/**
 * A service account in the drawer: its overview and credentials.
 *
 * @param props The id of the service account.
 * @returns The sections, or their loading or read error.
 */
export function ServiceAccountDrawerContent({ id }: IPrincipalDrawerContentProps): JSX.Element {
  const canManage = useHolds(MANAGE_SERVICE_ACCOUNTS);
  const account = useServiceAccount(id);
  // Not once it was read, so a deleted account does not turn into an error while the drawer closes.
  if (account.isError && account.data === undefined)
    return <InlineReadError error={account.error} onRetry={() => void account.refetch()} />;
  if (account.data === undefined) return <ServiceAccountSectionsSkeleton />;
  return (
    <>
      <ServiceAccountOverview serviceAccount={account.data} />
      {canManage && <ServiceAccountCredentials serviceAccount={account.data} canManage={canManage} />}
    </>
  );
}
