/**
 * A mail read from Mailpit.
 */
export interface IMailMessage {
  /** Mailpit message id. */
  readonly id: string;
  /** Subject line. */
  readonly subject: string;
  /** Recipient addresses. */
  readonly to: readonly string[];
  /** Plain-text body. */
  readonly text: string;
  /** HTML body. */
  readonly html: string;
}
