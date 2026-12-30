import type { IPlatformPage, IServiceAccount } from "@fundusstack/platform-sdk";
import type { InfiniteData, UseInfiniteQueryResult } from "@tanstack/react-query";

/** Props of `ServiceAccountsTable`. */
export interface IServiceAccountsTableProps {
  /** The query of the service accounts. */
  readonly accounts: UseInfiniteQueryResult<InfiniteData<IPlatformPage<IServiceAccount>, string | undefined>>;
  /** The search the accounts were read with; empty for every account. */
  readonly search: string;
}
