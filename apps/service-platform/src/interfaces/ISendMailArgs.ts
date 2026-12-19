/**
 * One plain-text mail.
 */
export interface ISendMailArgs {
  /** Recipient address. */
  readonly to: string;
  /** Subject line. */
  readonly subject: string;
  /** Plain-text body. */
  readonly text: string;
}
