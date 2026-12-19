/**
 * The service account of a customer service before and after a change;
 * `null` is none.
 */
export interface IQueuePublisherChangeArgs {
  /** The account that stops delivering its events. */
  readonly from: string | null;
  /** The account that delivers them from now on. */
  readonly to: string | null;
}
