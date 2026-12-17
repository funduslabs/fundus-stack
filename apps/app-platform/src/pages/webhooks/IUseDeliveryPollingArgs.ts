/** The arguments of `useDeliveryPolling`. */
export interface IUseDeliveryPollingArgs {
  /** The subscription whose log is read. */
  readonly subscriptionId: string;
  /** Whether a delivery is still on its way. */
  readonly isInFlight: boolean;
  /** Whether "Load more" is reading a page. */
  readonly isFetchingNextPage: boolean;
  /** Reads the log again. */
  readonly refetch: (options: { readonly cancelRefetch: boolean }) => Promise<unknown>;
}
