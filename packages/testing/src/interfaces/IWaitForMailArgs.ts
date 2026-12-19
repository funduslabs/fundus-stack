import type { IMailpitEndpoint } from "./IMailpitEndpoint.ts";

/**
 * What `waitForMail` looks for.
 */
export interface IWaitForMailArgs {
  /** The Mailpit of the run. */
  readonly mailpit: IMailpitEndpoint;
  /** Recipient address. */
  readonly to: string;
  /** Exact subject line. */
  readonly subject: string;
  /** How long to wait for the mail, in milliseconds (default 10 000). */
  readonly timeoutMs?: number;
}
