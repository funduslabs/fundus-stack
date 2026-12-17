import type { PlatformPage, ServiceAccount } from "@fundusstack/platform-sdk";
import type { InfiniteData, UseInfiniteQueryResult } from "@tanstack/react-query";

/** Props of `ServiceAccountsTable`. */
export interface IServiceAccountsTableProps {
  /** The query of the service accounts. */
  readonly accounts: UseInfiniteQueryResult<InfiniteData<PlatformPage<ServiceAccount>, string | undefined>>;
}
