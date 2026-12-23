/**
 * One finished mail to send over SMTP.
 */
export interface ISendMailArgs {
  /** Recipient address. */
  readonly to: string;
  /** Subject line. */
  readonly subject: string;
  /** The HTML. */
  readonly html: string;
  /** The plain text with the same content. */
  readonly text: string;
}
