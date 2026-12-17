/** What a change of a subscription needs to know about earlier failures. */
export interface IWebhookChange {
  /** Whether a change lost a race and the subscription is being read again; changes wait meanwhile. */
  readonly isRefreshing: boolean;
  /** Says why a change failed; one that lost a race reads the subscription again first. */
  readonly handleFailure: (error: unknown) => void;
}
