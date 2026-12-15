import type { MailpitEndpoint } from "../../interfaces/MailpitEndpoint.ts";

/**
 * What `waitForMail` looks for.
 */
export interface MailSearchInput {
  /** The Mailpit of the run. */
  readonly mailpit: MailpitEndpoint;
  /** Recipient address. */
  readonly to: string;
  /** Exact subject line. */
  readonly subject: string;
  /** How long to wait for the mail, in milliseconds (default 10 000). */
  readonly timeoutMs?: number;
}
