/**
 * A message in a Mailpit search result (the fields the steps use).
 */
export interface IMailpitSummary {
  /** Mailpit message id. */
  readonly ID: string;
  /** Subject line. */
  readonly Subject: string;
}
