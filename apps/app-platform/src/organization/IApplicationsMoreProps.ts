/** Props of `ApplicationsMore`. */
export interface IApplicationsMoreProps {
  /** Whether the platform has a further page. */
  readonly hasNextPage: boolean;
  /** Whether the further page is being read. */
  readonly isFetchingNextPage: boolean;
  /** Whether the read of the further page failed. */
  readonly isFetchNextPageError: boolean;
  /** Reads the further page. */
  readonly onFetchNextPage: () => void;
}
